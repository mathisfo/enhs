import { randomBytes } from "node:crypto";

import {
  giftCardValidUntil,
  isGiftCardExpired,
} from "@/lib/booking/booking-window";
import { EXPERIENCES, type ExperienceTypeKey } from "@/lib/booking/config";
import { absoluteUrl } from "@/server/app-url";
import { db } from "@/server/db";
import { getPaymentProvider } from "@/server/payments";
import { type PaymentSnapshot, toMsisdn } from "@/server/payments/vipps";
import { type GiftCard, Prisma } from "../../../generated/prisma";
import {
  emailAdminGiftCardSold,
  emailGiftCardPaid,
  emailGiftCardRefunded,
} from "./emails";
import { BookingError, syncPayment } from "./service";
import {
  GIFT_CARD_REFERENCE_PREFIX,
  isGiftCardReference,
  newGiftCardCode,
} from "./gift-card-code";
import {
  createGiftCardToken,
  parseManageToken,
  verifyGiftCardToken,
} from "./token";

/**
 * Gift cards for a glider experience without a date. Unlike bookings, the
 * money is charged as soon as the buyer approves in Vipps: the gift card is
 * what is delivered, and the recipient agrees a time with the club later.
 */

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function giftCardToken(g: Pick<GiftCard, "id" | "tokenVersion">) {
  return createGiftCardToken(g.id, g.tokenVersion);
}

function amountsFrom(snap: PaymentSnapshot) {
  return {
    paymentState: snap.state,
    authorizedOre: snap.authorizedOre,
    capturedOre: snap.capturedOre,
    refundedOre: snap.refundedOre,
    cancelledOre: snap.cancelledOre,
  };
}

export type CreateGiftCardInput = {
  experienceType: ExperienceTypeKey;
  buyerName: string;
  email: string;
  phone: string;
  recipientName: string;
  greeting?: string | null;
  acceptTerms: boolean;
};

export async function createGiftCard(input: CreateGiftCardInput) {
  if (!input.acceptTerms) {
    throw new BookingError("BAD_REQUEST", "Du må godta vilkårene.");
  }
  const experience = EXPERIENCES[input.experienceType];
  const data = {
    reference: `${GIFT_CARD_REFERENCE_PREFIX}${randomBytes(6).toString("hex")}`,
    experienceType: input.experienceType,
    priceOre: experience.priceOre,
    buyerName: input.buyerName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    recipientName: input.recipientName.trim(),
    greeting: input.greeting?.trim() ?? null,
    termsAcceptedAt: new Date(),
    paymentState: "CREATED",
  };

  // A new code if one is already taken (very unlikely).
  let card: GiftCard | null = null;
  for (let attempt = 0; !card; attempt++) {
    try {
      card = await db.giftCard.create({
        data: { ...data, code: newGiftCardCode() },
      });
    } catch (error) {
      const duplicate =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";
      if (!duplicate || attempt >= 4) throw error;
    }
  }

  const token = giftCardToken(card);
  try {
    const { redirectUrl } = await getPaymentProvider().createPayment({
      reference: card.reference,
      amountOre: card.priceOre,
      description: `Seilfly: Gavekort, ${experience.label.toLowerCase()}`,
      returnUrl: absoluteUrl(
        `/booking/gavekort/vis?token=${encodeURIComponent(token)}&fra=vipps`,
      ),
      phoneNumber: toMsisdn(card.phone),
    });
    await db.giftCard.update({
      where: { id: card.id },
      data: { vippsRedirectUrl: redirectUrl },
    });
    return { token, redirectUrl };
  } catch (error) {
    await db.giftCard.update({
      where: { id: card.id },
      data: { status: "PAYMENT_FAILED", paymentError: errorMessage(error) },
    });
    throw new BookingError(
      "INTERNAL_SERVER_ERROR",
      "Vi fikk ikke startet betalingen i Vipps. Prøv igjen om litt.",
    );
  }
}

const lastSyncAt = new Map<string, number>();

/**
 * Reads the payment from Vipps and moves the gift card forward: once the buyer
 * has approved, the whole amount is captured and the card becomes PAID.
 * Idempotent; the e-mails are sent exactly once.
 */
export async function syncGiftCardPayment(
  reference: string,
  opts: { strict?: boolean; minIntervalMs?: number } = {},
) {
  const card = await db.giftCard.findUnique({ where: { reference } });
  if (!card) return null;

  if (opts.minIntervalMs) {
    const last = lastSyncAt.get(reference) ?? 0;
    if (Date.now() - last < opts.minIntervalMs) return card;
    lastSyncAt.set(reference, Date.now());
    if (lastSyncAt.size > 5000) lastSyncAt.clear();
  }

  const provider = getPaymentProvider();
  let snap: PaymentSnapshot;
  try {
    snap = await provider.getPayment(reference);
  } catch (error) {
    console.error(`[gift-card] could not fetch payment ${reference}`, error);
    if (opts.strict) {
      throw new BookingError(
        "INTERNAL_SERVER_ERROR",
        `Kunne ikke hente betalingen fra Vipps: ${errorMessage(error)}`,
      );
    }
    return card;
  }

  const awaiting = card.status === "PENDING_PAYMENT";
  if (awaiting && snap.state === "AUTHORIZED") {
    if (snap.capturedOre < card.priceOre) {
      try {
        await provider.capture(reference, card.priceOre - snap.capturedOre);
      } catch (error) {
        // A parallel sync may have captured it already; check again.
        console.error(`[gift-card] capture failed for ${reference}`, error);
      }
      snap = await provider.getPayment(reference);
    }
    if (snap.capturedOre < card.priceOre) {
      await db.giftCard.update({
        where: { id: card.id },
        data: {
          ...amountsFrom(snap),
          paymentError:
            "Betalingen er godkjent, men beløpet ble ikke trukket i Vipps.",
        },
      });
    } else {
      const { count } = await db.giftCard.updateMany({
        where: { id: card.id, status: "PENDING_PAYMENT" },
        data: {
          ...amountsFrom(snap),
          status: "PAID",
          paidAt: new Date(),
          paymentError: null,
        },
      });
      if (count) {
        const paid = await db.giftCard.findUniqueOrThrow({
          where: { id: card.id },
        });
        await emailGiftCardPaid(paid, giftCardToken(paid));
        await emailAdminGiftCardSold(paid);
      }
    }
  } else if (
    awaiting &&
    (snap.state === "ABORTED" ||
      snap.state === "EXPIRED" ||
      snap.state === "TERMINATED")
  ) {
    await db.giftCard.updateMany({
      where: { id: card.id, status: "PENDING_PAYMENT" },
      data: { ...amountsFrom(snap), status: "PAYMENT_FAILED" },
    });
  } else {
    await db.giftCard.update({
      where: { id: card.id },
      data: amountsFrom(snap),
    });
  }

  return db.giftCard.findUnique({ where: { id: card.id } });
}

export { isGiftCardReference };

/** Syncs a payment from Vipps, whether it is a booking or a gift card. */
export async function syncAnyPayment(reference: string) {
  if (isGiftCardReference(reference)) {
    await syncGiftCardPayment(reference);
  } else {
    await syncPayment(reference);
  }
}

/** Picks up gift cards whose payment was never completed or captured. */
export async function reconcileGiftCards(now = new Date()) {
  const stale = await db.giftCard.findMany({
    where: {
      status: "PENDING_PAYMENT",
      createdAt: { lt: new Date(now.getTime() - 2 * 60_000) },
    },
    select: { reference: true },
    take: 100,
  });
  for (const g of stale) await syncGiftCardPayment(g.reference);
  return stale.length;
}

// ---------------------------------------------------------------------------
// Buyer
// ---------------------------------------------------------------------------

export async function getGiftCardByToken(token: string) {
  const id = parseManageToken(token);
  const card = id ? await db.giftCard.findUnique({ where: { id } }) : null;
  if (!card || !verifyGiftCardToken(token, card.id, card.tokenVersion)) {
    throw new BookingError(
      "NOT_FOUND",
      "Fant ikke gavekortet. Sjekk at lenken er riktig.",
    );
  }
  return card;
}

/** What the gift card page shows. No buyer contact details. */
export function toGiftCardView(g: GiftCard) {
  const valid = g.status === "PAID" || g.status === "REDEEMED";
  return {
    status: g.status,
    experienceType: g.experienceType,
    experienceLabel: EXPERIENCES[g.experienceType].label,
    priceOre: g.priceOre,
    recipientName: g.recipientName,
    greeting: g.greeting,
    // The code is only shown once it has been paid for.
    code: valid ? g.code : null,
    paidAt: g.paidAt,
    validUntil: g.paidAt ? giftCardValidUntil(g.paidAt) : null,
    expired: g.status === "PAID" && !!g.paidAt && isGiftCardExpired(g.paidAt),
    redeemedAt: g.redeemedAt,
    refundedAt: g.refundedAt,
    paymentError: g.status === "PENDING_PAYMENT" ? g.paymentError : null,
  };
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listGiftCards(now = new Date()) {
  const cards = await db.giftCard.findMany({
    where: { status: { not: "PENDING_PAYMENT" } },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  return cards.map((g) => ({
    ...g,
    validUntil: g.paidAt ? giftCardValidUntil(g.paidAt) : null,
    expired:
      g.status === "PAID" && !!g.paidAt && isGiftCardExpired(g.paidAt, now),
  }));
}

async function findGiftCard(id: string) {
  const card = await db.giftCard.findUnique({ where: { id } });
  if (!card) throw new BookingError("NOT_FOUND", "Fant ikke gavekortet.");
  return card;
}

/** The recipient has agreed a time (or flown): the card cannot be used again. */
export async function redeemGiftCard(id: string, note: string | null) {
  const { count } = await db.giftCard.updateMany({
    where: { id, status: "PAID" },
    data: {
      status: "REDEEMED",
      redeemedAt: new Date(),
      redeemedNote: note?.trim() ? note.trim() : null,
    },
  });
  if (!count) {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Bare betalte gavekort som ikke er brukt, kan merkes som brukt.",
    );
  }
  return findGiftCard(id);
}

/** Undoes «brukt», for example if the trip had to be called off. */
export async function unredeemGiftCard(id: string) {
  const { count } = await db.giftCard.updateMany({
    where: { id, status: "REDEEMED" },
    data: { status: "PAID", redeemedAt: null, redeemedNote: null },
  });
  if (!count) {
    throw new BookingError("PRECONDITION_FAILED", "Gavekortet er ikke brukt.");
  }
  return findGiftCard(id);
}

/** Refunds the whole amount; the card can no longer be used. */
export async function refundGiftCard(id: string) {
  const card = await findGiftCard(id);
  if (card.status !== "PAID") {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Bare betalte gavekort som ikke er brukt, kan refunderes.",
    );
  }
  const provider = getPaymentProvider();
  try {
    const remaining = card.capturedOre - card.refundedOre;
    if (remaining > 0) await provider.refund(card.reference, remaining);
    const snap = await provider.getPayment(card.reference);
    const { count } = await db.giftCard.updateMany({
      where: { id, status: "PAID" },
      data: {
        ...amountsFrom(snap),
        status: "REFUNDED",
        refundedAt: new Date(),
        paymentError: null,
      },
    });
    const refunded = await findGiftCard(id);
    if (count) await emailGiftCardRefunded(refunded);
    return refunded;
  } catch (error) {
    if (error instanceof BookingError) throw error;
    await db.giftCard.update({
      where: { id },
      data: { paymentError: `Refusjon feilet: ${errorMessage(error)}` },
    });
    throw new BookingError(
      "INTERNAL_SERVER_ERROR",
      `Refusjonen i Vipps feilet: ${errorMessage(error)}`,
    );
  }
}

export async function resendGiftCard(id: string) {
  const card = await findGiftCard(id);
  if (card.status !== "PAID" && card.status !== "REDEEMED") {
    throw new BookingError("PRECONDITION_FAILED", "Gavekortet er ikke betalt.");
  }
  if (!(await emailGiftCardPaid(card, giftCardToken(card)))) {
    throw new BookingError(
      "INTERNAL_SERVER_ERROR",
      "Kunne ikke sende e-posten. Prøv igjen senere.",
    );
  }
  return card;
}

export async function updateGiftCardNote(id: string, note: string | null) {
  await findGiftCard(id);
  return db.giftCard.update({
    where: { id },
    data: { internalNote: note?.trim() ? note.trim() : null },
  });
}

/** Admin's link to the printable card, e.g. to send it on by hand. */
export function adminGiftCardUrl(g: GiftCard) {
  return absoluteUrl(
    `/booking/gavekort/vis?token=${encodeURIComponent(giftCardToken(g))}`,
  );
}
