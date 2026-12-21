import { randomBytes } from "node:crypto";

import {
  isWithinBookingWindow,
  shiftDateKey,
} from "@/lib/booking/booking-window";
import {
  BOOKING_CLOSES_DAY_BEFORE_AT,
  canCustomerCancel,
  CUSTOMER_CANCELLATION_LIMIT_HOURS,
  EXPERIENCES,
  type ExperienceTypeKey,
  MAX_PASSENGER_WEIGHT_KG,
  PAYMENT_HOLD_MINUTES,
} from "@/lib/booking/config";
import {
  formatOsloDateTime,
  osloDateKey,
  osloToUtc,
} from "@/lib/booking/oslo-time";
import { absoluteUrl } from "@/server/app-url";
import { db } from "@/server/db";
import { getAslPilots } from "@/server/myweblog/asl";
import { getPaymentProvider } from "@/server/payments";
import { type PaymentSnapshot, toMsisdn } from "@/server/payments/vipps";
import {
  type Booking,
  type BookingSlot,
  type CancellationReason,
  type Prisma,
} from "../../../generated/prisma";
import {
  cancellationLabel,
  describeBookingForPilot,
  emailAdminBookingEvent,
  emailBookingCancelled,
  emailBookingCompleted,
  emailBookingConfirmed,
  emailBookingMoved,
  emailBookingReminder,
  emailManageLinks,
  emailPilotUpdate,
} from "./emails";
import {
  createManageToken,
  parseManageToken,
  verifyManageToken,
} from "./token";

export type BookingErrorCode =
  | "BAD_REQUEST"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "PRECONDITION_FAILED"
  | "INTERNAL_SERVER_ERROR";

/** Domain error with a user-facing Norwegian message. */
export class BookingError extends Error {
  constructor(
    readonly code: BookingErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "BookingError";
  }
}

/**
 * The reason the club gives when it cancels. It is shown to the customer on
 * the manage page, in admin and in the cancellation e-mail, so it is required.
 */
function requireClubNote(note: string): string {
  const trimmed = note.trim();
  if (!trimmed) {
    throw new BookingError(
      "BAD_REQUEST",
      "Skriv en begrunnelse for avlysningen.",
    );
  }
  return trimmed;
}

type Tx = Prisma.TransactionClient;
type BookingWithSlot = Booking & { slot: BookingSlot };

const MS_PER_MINUTE = 60_000;

/** Bookings that occupy a seat: paid, or unpaid but still within the hold. */
function seatTakenWhere(now: Date): Prisma.BookingWhereInput {
  return {
    OR: [
      { status: { in: ["CONFIRMED", "COMPLETED"] } },
      { status: "PENDING_PAYMENT", holdExpiresAt: { gt: now } },
    ],
  };
}

async function lockSlot(tx: Tx, slotId: string) {
  await tx.$queryRaw`SELECT id FROM "BookingSlot" WHERE id = ${slotId} FOR UPDATE`;
  const slot = await tx.bookingSlot.findUnique({ where: { id: slotId } });
  if (!slot) throw new BookingError("NOT_FOUND", "Fant ikke tidspunktet.");
  return slot;
}

async function addEvent(
  client: Tx | typeof db,
  bookingId: string,
  type: string,
  message: string,
  actor?: string | null,
) {
  await client.bookingEvent.create({
    data: { bookingId, type, message, actor: actor ?? null },
  });
}

function newReference(startsAt: Date): string {
  const date = osloDateKey(startsAt).replaceAll("-", "");
  return `enhs-${date}-${randomBytes(5).toString("hex")}`;
}

function tokenFor(b: Pick<Booking, "id" | "tokenVersion">) {
  return createManageToken(b.id, b.tokenVersion);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// ---------------------------------------------------------------------------
// Pilot notifications
// ---------------------------------------------------------------------------

type PilotRef = { email: string; name: string | null };

async function pilotDaySlots(pilotEmail: string, date: Date) {
  const dayStart = osloToUtc(osloDateKey(date), "00:00");
  const dayEnd = new Date(dayStart.getTime() + 36 * 60 * MS_PER_MINUTE);
  const slots = await db.bookingSlot.findMany({
    where: {
      pilots: { some: { email: pilotEmail.toLowerCase() } },
      startsAt: { gte: dayStart, lt: dayEnd },
    },
    include: {
      bookings: { orderBy: { createdAt: "asc" } },
      pilots: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { startsAt: "asc" },
  });
  const key = osloDateKey(date);
  return slots.filter((s) => osloDateKey(s.startsAt) === key);
}

/**
 * E-mails the duty pilots (ASL) of a slot – or the given recipients – each
 * with their own up-to-date overview of the day. Returns true if all were sent.
 */
export async function notifyPilot(
  slot: Pick<BookingSlot, "id" | "startsAt">,
  headline: string,
  details?: string,
  recipients?: PilotRef[],
) {
  const pilots =
    recipients ??
    (await db.bookingSlotPilot.findMany({
      where: { slotId: slot.id },
      orderBy: { createdAt: "asc" },
    }));
  let allSent = pilots.length > 0;
  for (const pilot of pilots) {
    const sent = await emailPilotUpdate({
      pilotEmail: pilot.email,
      pilotName: pilot.name,
      date: slot.startsAt,
      headline,
      details,
      daySlots: await pilotDaySlots(pilot.email, slot.startsAt),
    });
    allSent &&= sent;
  }
  return allSent;
}

const pilotNames = (pilots: PilotRef[]) =>
  pilots.map((p) => p.name ?? p.email).join(", ");

/**
 * Whether anyone is coming to the slot. The ASL is only told about slots
 * with bookings: an empty slot needs nothing from them.
 */
async function slotHasBookings(slotId: string) {
  const confirmed = await db.booking.count({
    where: { slotId, status: "CONFIRMED" },
  });
  return confirmed > 0;
}

export type DutyPilotInput = { email: string; name?: string | null };

/**
 * Normalizes the chosen duty pilots and checks that newly added ones are in
 * the ASL group in MyWebLog. If MyWebLog is unavailable the admin's input is
 * accepted as-is, so booking administration never depends on MyWebLog being up.
 */
async function resolveDutyPilots(
  input: DutyPilotInput[],
  alreadyOnSlot: PilotRef[] = [],
) {
  const unique = new Map<string, DutyPilotInput>();
  for (const p of input) unique.set(p.email.trim().toLowerCase(), p);
  if (unique.size === 0) {
    throw new BookingError("BAD_REQUEST", "Velg minst én vakthavende ASL.");
  }
  const existing = new Map(alreadyOnSlot.map((p) => [p.email, p]));
  const asl = await getAslPilots();
  const aslByEmail = new Map(
    asl.status === "ok"
      ? asl.pilots.flatMap((p) => (p.email ? [[p.email, p] as const] : []))
      : [],
  );

  return [...unique].map(([email, p]) => {
    const fromMyWebLog = aslByEmail.get(email);
    if (fromMyWebLog) {
      return {
        email,
        name: fromMyWebLog.name,
        myweblogUserId: fromMyWebLog.myweblogUserId,
      };
    }
    if (asl.status === "ok" && !existing.has(email)) {
      throw new BookingError(
        "BAD_REQUEST",
        `${p.name?.trim() ? p.name.trim() : email} er ikke registrert som ASL i MyWebLog.`,
      );
    }
    return {
      email,
      name: p.name?.trim() ?? existing.get(email)?.name ?? null,
      myweblogUserId: null,
    };
  });
}

// ---------------------------------------------------------------------------
// Public: availability and booking creation
// ---------------------------------------------------------------------------

export async function listAvailability(from: Date, to: Date, now = new Date()) {
  const slots = await db.bookingSlot.findMany({
    where: {
      status: "OPEN",
      startsAt: { gte: from, lt: to },
    },
    include: {
      _count: { select: { bookings: { where: seatTakenWhere(now) } } },
    },
    orderBy: { startsAt: "asc" },
  });
  return slots.map((s) => {
    const remaining = Math.max(0, s.capacity - s._count.bookings);
    return {
      id: s.id,
      startsAt: s.startsAt,
      durationMinutes: s.durationMinutes,
      capacity: s.capacity,
      remaining,
      allowAerobatic: s.allowAerobatic,
      publicNote: s.publicNote,
      bookable:
        s.bookingOpen &&
        remaining > 0 &&
        isWithinBookingWindow(s.startsAt, now),
    };
  });
}

export type CreateBookingInput = {
  slotId: string;
  experienceType: ExperienceTypeKey;
  contactName: string;
  email: string;
  phone: string;
  passengerName: string;
  passengerWeightKg: number;
  comment?: string | null;
  acceptTerms: boolean;
};

export async function createBooking(input: CreateBookingInput) {
  if (!input.acceptTerms) {
    throw new BookingError("BAD_REQUEST", "Du må godta vilkårene.");
  }
  if (input.passengerWeightKg > MAX_PASSENGER_WEIGHT_KG) {
    throw new BookingError(
      "BAD_REQUEST",
      `Maks vekt for passasjer er ${MAX_PASSENGER_WEIGHT_KG} kg.`,
    );
  }
  const now = new Date();
  const experience = EXPERIENCES[input.experienceType];

  const booking = await db.$transaction(async (tx) => {
    const slot = await lockSlot(tx, input.slotId);
    if (slot.status !== "OPEN" || !slot.bookingOpen) {
      throw new BookingError(
        "CONFLICT",
        "Tidspunktet er ikke lenger åpent for booking.",
      );
    }
    if (!isWithinBookingWindow(slot.startsAt, now)) {
      throw new BookingError(
        "CONFLICT",
        "Det er for sent å booke dette tidspunktet. Booking stenger kl. 20 dagen før.",
      );
    }
    if (input.experienceType === "AEROBATIC" && !slot.allowAerobatic) {
      throw new BookingError(
        "BAD_REQUEST",
        "Akrobatikk er ikke tilgjengelig på dette tidspunktet.",
      );
    }
    const taken = await tx.booking.count({
      where: { slotId: slot.id, ...seatTakenWhere(now) },
    });
    if (taken >= slot.capacity) {
      throw new BookingError(
        "CONFLICT",
        "Tidspunktet er dessverre fullbooket.",
      );
    }
    const created = await tx.booking.create({
      data: {
        slotId: slot.id,
        reference: newReference(slot.startsAt),
        experienceType: input.experienceType,
        priceOre: experience.priceOre,
        contactName: input.contactName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        passengerName: input.passengerName.trim(),
        passengerWeightKg: input.passengerWeightKg,
        comment: input.comment?.trim() ?? null,
        termsAcceptedAt: now,
        holdExpiresAt: new Date(
          now.getTime() + PAYMENT_HOLD_MINUTES * MS_PER_MINUTE,
        ),
        paymentState: "CREATED",
      },
      include: { slot: true },
    });
    await addEvent(
      tx,
      created.id,
      "CREATED",
      "Booking opprettet, venter på Vipps-betaling.",
      "kunde",
    );
    return created;
  });

  const token = tokenFor(booking);
  try {
    const { redirectUrl } = await getPaymentProvider().createPayment({
      reference: booking.reference,
      amountOre: booking.priceOre,
      description: `${experience.label} ${formatOsloDateTime(booking.slot.startsAt)}`,
      returnUrl: absoluteUrl(
        `/booking/administrer?token=${encodeURIComponent(token)}&fra=vipps`,
      ),
      phoneNumber: toMsisdn(booking.phone),
    });
    await db.booking.update({
      where: { id: booking.id },
      data: { vippsRedirectUrl: redirectUrl },
    });
    return { bookingId: booking.id, token, redirectUrl };
  } catch (error) {
    await db.booking.update({
      where: { id: booking.id },
      data: { status: "PAYMENT_FAILED", paymentError: errorMessage(error) },
    });
    await addEvent(
      db,
      booking.id,
      "PAYMENT_ERROR",
      `Kunne ikke starte Vipps-betaling: ${errorMessage(error)}`,
    );
    throw new BookingError(
      "INTERNAL_SERVER_ERROR",
      "Vi fikk ikke startet betalingen i Vipps. Prøv igjen om litt.",
    );
  }
}

// ---------------------------------------------------------------------------
// Payment synchronisation (webhook, return page, cron and admin)
// ---------------------------------------------------------------------------

function amountsFrom(snap: PaymentSnapshot) {
  return {
    paymentState: snap.state,
    authorizedOre: snap.authorizedOre,
    capturedOre: snap.capturedOre,
    refundedOre: snap.refundedOre,
    cancelledOre: snap.cancelledOre,
    captureGuaranteedUntil: snap.captureGuaranteedUntil,
  };
}

/**
 * Reads the payment from Vipps and moves the booking forward. Idempotent and
 * safe to call concurrently: status transitions are guarded by conditional
 * updates so side effects (e-mails) happen exactly once.
 */
const lastSyncAt = new Map<string, number>();

export async function syncPayment(
  reference: string,
  opts: { strict?: boolean; minIntervalMs?: number } = {},
) {
  const booking = await db.booking.findUnique({
    where: { reference },
    include: { slot: true },
  });
  if (!booking) return null;

  // Throttles public polling so one visitor cannot hammer the Vipps API.
  if (opts.minIntervalMs) {
    const last = lastSyncAt.get(reference) ?? 0;
    if (Date.now() - last < opts.minIntervalMs) return booking;
    lastSyncAt.set(reference, Date.now());
    if (lastSyncAt.size > 5000) lastSyncAt.clear();
  }

  let snap: PaymentSnapshot;
  try {
    snap = await getPaymentProvider().getPayment(reference);
  } catch (error) {
    console.error(`[booking] could not fetch payment ${reference}`, error);
    if (opts.strict) {
      throw new BookingError(
        "INTERNAL_SERVER_ERROR",
        `Kunne ikke hente betalingen fra Vipps: ${errorMessage(error)}`,
      );
    }
    return booking;
  }

  await db.booking.update({
    where: { id: booking.id },
    data: amountsFrom(snap),
  });

  const awaitingPayment =
    booking.status === "PENDING_PAYMENT" || booking.status === "PAYMENT_FAILED";

  if (awaitingPayment && snap.state === "AUTHORIZED") {
    await confirmAuthorizedBooking(booking.id);
  } else if (
    booking.status === "PENDING_PAYMENT" &&
    (snap.state === "ABORTED" ||
      snap.state === "EXPIRED" ||
      snap.state === "TERMINATED")
  ) {
    const { count } = await db.booking.updateMany({
      where: { id: booking.id, status: "PENDING_PAYMENT" },
      data: { status: "PAYMENT_FAILED" },
    });
    if (count) {
      const label = {
        ABORTED: "avbrutt av kunden",
        EXPIRED: "utløpt",
        TERMINATED: "avsluttet",
      }[snap.state];
      await addEvent(
        db,
        booking.id,
        "PAYMENT_FAILED",
        `Vipps-betalingen ble ${label}.`,
        "vipps",
      );
    }
  }

  return db.booking.findUnique({
    where: { id: booking.id },
    include: { slot: true },
  });
}

async function confirmAuthorizedBooking(bookingId: string) {
  const now = new Date();
  const awaiting = {
    status: { in: ["PENDING_PAYMENT", "PAYMENT_FAILED"] },
  } satisfies Prisma.BookingWhereInput;
  const outcome = await db.$transaction(async (tx) => {
    const { slotId } = await tx.booking.findUniqueOrThrow({
      where: { id: bookingId },
      select: { slotId: true },
    });
    const slot = await lockSlot(tx, slotId);
    // Status is re-checked after taking the lock, and every write below is
    // conditional, so concurrent confirmations/cancellations cannot overwrite
    // each other.
    const current = await tx.booking.findFirst({
      where: { id: bookingId, ...awaiting },
      select: { id: true },
    });
    if (!current) return "noop" as const;
    const others = await tx.booking.count({
      where: {
        slotId: slot.id,
        id: { not: bookingId },
        ...seatTakenWhere(now),
      },
    });
    const hasRoom = slot.status === "OPEN" && others < slot.capacity;
    if (!hasRoom) {
      const { count } = await tx.booking.updateMany({
        where: { id: bookingId, ...awaiting },
        data: {
          status: "CANCELLED",
          cancelledAt: now,
          cancellationReason: "OVERBOOKED",
        },
      });
      if (!count) return "noop" as const;
      await addEvent(
        tx,
        bookingId,
        "CANCELLED",
        "Betaling godkjent etter at tidspunktet ble tatt/stengt – kanselleres automatisk.",
        "system",
      );
      return "overbooked" as const;
    }
    const { count } = await tx.booking.updateMany({
      where: { id: bookingId, ...awaiting },
      data: { status: "CONFIRMED", confirmedAt: now, paymentError: null },
    });
    if (!count) return "noop" as const;
    await addEvent(
      tx,
      bookingId,
      "CONFIRMED",
      "Betaling reservert i Vipps. Booking bekreftet.",
      "vipps",
    );
    return "confirmed" as const;
  });

  if (outcome === "noop") return;
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: bookingId },
    include: { slot: true },
  });

  if (outcome === "overbooked") {
    await releaseFunds(booking, "system");
    await emailBookingCancelled(booking, "OVERBOOKED");
    return;
  }

  await emailBookingConfirmed(booking, tokenFor(booking));
  await emailAdminBookingEvent("BOOKED", booking);
  await notifyPilot(
    booking.slot,
    `Ny booking ${formatOsloDateTime(booking.slot.startsAt)}`,
    describeBookingForPilot(booking),
  );
}

/**
 * Gives all money back to the customer: cancels what is only reserved and
 * refunds what has been captured. Records an error on the booking instead of
 * throwing so the admin can retry from the dashboard.
 */
export async function releaseFunds(booking: Booking, actor: string) {
  const provider = getPaymentProvider();
  try {
    const snap = await provider.getPayment(booking.reference);
    if (snap.state === "CREATED") {
      await provider.cancel(booking.reference);
    } else if (snap.state === "AUTHORIZED") {
      const toRefund = snap.capturedOre - snap.refundedOre;
      const reserved =
        snap.authorizedOre - snap.capturedOre - snap.cancelledOre;
      if (toRefund > 0) await provider.refund(booking.reference, toRefund);
      if (reserved > 0) await provider.cancel(booking.reference);
    }
    const after = await provider.getPayment(booking.reference);
    await db.booking.update({
      where: { id: booking.id },
      data: { ...amountsFrom(after), paymentError: null },
    });
    const returned = after.refundedOre + after.cancelledOre;
    if (returned > 0) {
      await addEvent(
        db,
        booking.id,
        "REFUNDED",
        `Frigitt/refundert ${returned / 100} kr i Vipps.`,
        actor,
      );
    }
    return true;
  } catch (error) {
    await db.booking.update({
      where: { id: booking.id },
      data: { paymentError: `Refusjon feilet: ${errorMessage(error)}` },
    });
    await addEvent(
      db,
      booking.id,
      "REFUND_FAILED",
      `Refusjon/frigjøring feilet: ${errorMessage(error)}`,
      actor,
    );
    return false;
  }
}

/** Captures the reserved amount once the flight has been carried out. */
async function captureBooking(booking: BookingWithSlot, actor: string) {
  const provider = getPaymentProvider();
  try {
    const remaining = booking.priceOre - booking.capturedOre;
    if (remaining > 0) await provider.capture(booking.reference, remaining);
    const snap = await provider.getPayment(booking.reference);
    const { count } = await db.booking.updateMany({
      where: { id: booking.id, status: "CONFIRMED" },
      data: {
        ...amountsFrom(snap),
        status: "COMPLETED",
        completedAt: new Date(),
        paymentError: null,
      },
    });
    if (count) {
      await addEvent(
        db,
        booking.id,
        "COMPLETED",
        `Tur gjennomført. ${snap.capturedOre / 100} kr trukket i Vipps.`,
        actor,
      );
      await emailBookingCompleted(booking);
    }
    return true;
  } catch (error) {
    await db.booking.update({
      where: { id: booking.id },
      data: { paymentError: `Trekk feilet: ${errorMessage(error)}` },
    });
    await addEvent(
      db,
      booking.id,
      "CAPTURE_FAILED",
      `Trekk i Vipps feilet: ${errorMessage(error)}`,
      actor,
    );
    return false;
  }
}

/** Marks a booking cancelled, returns the money and notifies the parties. */
async function cancelBookingInternal(opts: {
  bookingId: string;
  reason: CancellationReason;
  note?: string | null;
  actor: string;
  allowedStatuses: Booking["status"][];
  notifyPilot: boolean;
}) {
  const { count } = await db.booking.updateMany({
    where: { id: opts.bookingId, status: { in: opts.allowedStatuses } },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancellationReason: opts.reason,
      cancellationNote: opts.note ?? null,
    },
  });
  if (!count) {
    throw new BookingError(
      "CONFLICT",
      "Bookingen kan ikke avlyses i nåværende status.",
    );
  }
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: opts.bookingId },
    include: { slot: true },
  });
  await addEvent(
    db,
    booking.id,
    "CANCELLED",
    `${cancellationLabel(opts.reason)}${opts.note ? `: ${opts.note}` : ""}`,
    opts.actor,
  );
  const refunded = await releaseFunds(booking, opts.actor);
  await emailBookingCancelled(booking, opts.reason, opts.note);
  if (opts.notifyPilot) {
    await notifyPilot(
      booking.slot,
      `Booking avlyst ${formatOsloDateTime(booking.slot.startsAt)}`,
      `${cancellationLabel(opts.reason)}:\n${describeBookingForPilot(booking)}${opts.note ? `\n  Begrunnelse: ${opts.note}` : ""}`,
    );
  }
  return { booking, refunded };
}

/** Like cancelBookingInternal, but skips bookings whose status changed meanwhile. */
async function cancelIfStillActive(
  opts: Parameters<typeof cancelBookingInternal>[0],
) {
  try {
    return await cancelBookingInternal(opts);
  } catch (error) {
    if (error instanceof BookingError && error.code === "CONFLICT") return null;
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Customer self-service (token + e-mail)
// ---------------------------------------------------------------------------

export async function getBookingForCustomer(token: string, email: string) {
  const id = parseManageToken(token);
  const invalid = new BookingError(
    "FORBIDDEN",
    "Fant ingen booking som matcher lenken og e-postadressen.",
  );
  if (!id) throw invalid;
  const booking = await db.booking.findUnique({
    where: { id },
    include: { slot: true },
  });
  if (
    !booking ||
    !verifyManageToken(token, booking.id, booking.tokenVersion) ||
    booking.email !== email.trim().toLowerCase()
  ) {
    throw invalid;
  }
  return booking;
}

export function toCustomerView(b: BookingWithSlot, now = new Date()) {
  const active = b.status === "CONFIRMED" || b.status === "PENDING_PAYMENT";
  return {
    id: b.id,
    reference: b.reference,
    status: b.status,
    experienceType: b.experienceType,
    priceOre: b.priceOre,
    contactName: b.contactName,
    email: b.email,
    phone: b.phone,
    passengerName: b.passengerName,
    passengerWeightKg: b.passengerWeightKg,
    comment: b.comment,
    createdAt: b.createdAt,
    cancelledAt: b.cancelledAt,
    cancellationReason: b.cancellationReason,
    cancellationNote: b.cancellationNote,
    capturedOre: b.capturedOre,
    refundedOre: b.refundedOre,
    cancelledOre: b.cancelledOre,
    holdExpiresAt: b.status === "PENDING_PAYMENT" ? b.holdExpiresAt : null,
    paymentUrl:
      b.status === "PENDING_PAYMENT" && b.holdExpiresAt > now
        ? b.vippsRedirectUrl
        : null,
    canEdit: active && b.slot.startsAt > now,
    canCancel:
      b.status === "CONFIRMED" && canCustomerCancel(b.slot.startsAt, now),
    canReschedule:
      b.status === "CONFIRMED" && canCustomerCancel(b.slot.startsAt, now),
    slot: {
      id: b.slot.id,
      startsAt: b.slot.startsAt,
      durationMinutes: b.slot.durationMinutes,
      status: b.slot.status,
      publicNote: b.slot.publicNote,
    },
  };
}

export type CustomerUpdateInput = {
  contactName: string;
  phone: string;
  passengerName: string;
  passengerWeightKg: number;
  comment?: string | null;
};

export async function updateBookingAsCustomer(
  token: string,
  email: string,
  input: CustomerUpdateInput,
) {
  const booking = await getBookingForCustomer(token, email);
  if (!toCustomerView(booking).canEdit) {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Bookingen kan ikke endres lenger.",
    );
  }
  if (input.passengerWeightKg > MAX_PASSENGER_WEIGHT_KG) {
    throw new BookingError(
      "BAD_REQUEST",
      `Maks vekt for passasjer er ${MAX_PASSENGER_WEIGHT_KG} kg.`,
    );
  }
  const data = {
    contactName: input.contactName.trim(),
    phone: input.phone.trim(),
    passengerName: input.passengerName.trim(),
    passengerWeightKg: input.passengerWeightKg,
    comment: input.comment?.trim() ? input.comment.trim() : null,
  };
  const changed = (Object.keys(data) as (keyof typeof data)[]).filter(
    (key) => data[key] !== booking[key],
  );
  if (changed.length === 0) return booking;

  const updated = await db.booking.update({
    where: { id: booking.id },
    data,
    include: { slot: true },
  });
  await addEvent(
    db,
    booking.id,
    "UPDATED",
    `Kunden oppdaterte: ${changed.join(", ")}.`,
    "kunde",
  );
  if (updated.status === "CONFIRMED") {
    await notifyPilot(
      updated.slot,
      `Booking oppdatert ${formatOsloDateTime(updated.slot.startsAt)}`,
      describeBookingForPilot(updated),
    );
  }
  return updated;
}

export async function cancelBookingAsCustomer(token: string, email: string) {
  const booking = await getBookingForCustomer(token, email);
  if (booking.status === "PENDING_PAYMENT") {
    return cancelBookingInternal({
      bookingId: booking.id,
      reason: "CUSTOMER",
      actor: "kunde",
      allowedStatuses: ["PENDING_PAYMENT"],
      notifyPilot: false,
    });
  }
  if (!canCustomerCancel(booking.slot.startsAt)) {
    throw new BookingError(
      "PRECONDITION_FAILED",
      `Bookingen kan bare avbestilles mer enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før turen. Senere gis det ikke refusjon.`,
    );
  }
  const result = await cancelBookingInternal({
    bookingId: booking.id,
    reason: "CUSTOMER",
    actor: "kunde",
    allowedStatuses: ["CONFIRMED"],
    notifyPilot: true,
  });
  await emailAdminBookingEvent("CANCELLED_BY_CUSTOMER", result.booking);
  return result;
}

export async function rescheduleAsCustomer(
  token: string,
  email: string,
  targetSlotId: string,
) {
  const booking = await getBookingForCustomer(token, email);
  if (
    booking.status !== "CONFIRMED" ||
    !canCustomerCancel(booking.slot.startsAt)
  ) {
    throw new BookingError(
      "PRECONDITION_FAILED",
      `Tidspunktet kan bare endres mer enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før turen.`,
    );
  }
  return moveBooking(booking.id, targetSlotId, "kunde", {
    enforceBookingWindow: true,
  });
}

const resendLog = new Map<string, number>();

/** E-mails management links for an address. Silent on unknown addresses. */
export async function resendManageLinks(email: string) {
  const normalized = email.trim().toLowerCase();
  const last = resendLog.get(normalized);
  if (last && Date.now() - last < 60_000) return;
  resendLog.set(normalized, Date.now());

  const bookings = await db.booking.findMany({
    where: {
      email: normalized,
      status: { in: ["CONFIRMED", "PENDING_PAYMENT", "COMPLETED"] },
      slot: { startsAt: { gt: new Date(Date.now() - 7 * 86_400_000) } },
    },
    include: { slot: true },
    orderBy: { slot: { startsAt: "asc" } },
  });
  if (bookings.length === 0) return;
  await emailManageLinks(
    normalized,
    bookings.map((booking) => ({ booking, token: tokenFor(booking) })),
  );
}

// ---------------------------------------------------------------------------
// Admin: slots
// ---------------------------------------------------------------------------

/** A slot is one flight with one passenger seat, so capacity is always 1. */
export type SlotInput = {
  durationMinutes: number;
  allowAerobatic: boolean;
  bookingOpen: boolean;
  dutyPilots: DutyPilotInput[];
  publicNote?: string | null;
  internalNote?: string | null;
};

export async function createSlots(
  input: SlotInput & { date: string; times: string[] },
  adminUserId: string,
) {
  const times = [...new Set(input.times)].sort();
  if (times.length === 0)
    throw new BookingError("BAD_REQUEST", "Legg til minst ett klokkeslett.");
  const starts = times.map((t) => osloToUtc(input.date, t));
  const pilots = await resolveDutyPilots(input.dutyPilots);
  const created = await db.$transaction(
    starts.map((startsAt) =>
      db.bookingSlot.create({
        data: {
          startsAt,
          durationMinutes: input.durationMinutes,
          capacity: 1,
          allowAerobatic: input.allowAerobatic,
          bookingOpen: input.bookingOpen,
          pilots: { create: pilots },
          publicNote: input.publicNote?.trim() ?? null,
          internalNote: input.internalNote?.trim() ?? null,
          createdById: adminUserId,
        },
      }),
    ),
  );
  // No e-mail to the ASL yet: they hear about a slot once someone books it.
  return created;
}

export async function updateSlot(
  slotId: string,
  input: Partial<SlotInput> & { date?: string; time?: string },
) {
  const slot = await db.bookingSlot.findUnique({
    where: { id: slotId },
    include: {
      bookings: { where: seatTakenWhere(new Date()) },
      pilots: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!slot) throw new BookingError("NOT_FOUND", "Fant ikke slot.");
  if (slot.status !== "OPEN") {
    throw new BookingError("PRECONDITION_FAILED", "Kun åpne slots kan endres.");
  }

  let startsAt: Date | undefined;
  if (Boolean(input.date) !== Boolean(input.time)) {
    throw new BookingError(
      "BAD_REQUEST",
      "Oppgi både dato og klokkeslett for å endre tidspunkt.",
    );
  }
  if (input.date && input.time) {
    startsAt = osloToUtc(input.date, input.time);
    if (startsAt.getTime() === slot.startsAt.getTime()) startsAt = undefined;
  }
  if (startsAt && slot.bookings.length > 0) {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Tidspunktet kan ikke endres når slot har bookinger. Flytt bookingene til et annet slot først.",
    );
  }

  const oldPilots = slot.pilots;
  const newPilots = input.dutyPilots
    ? await resolveDutyPilots(input.dutyPilots, oldPilots)
    : oldPilots;
  const newEmails = new Set(newPilots.map((p) => p.email));
  const oldEmails = new Set(oldPilots.map((p) => p.email));
  const added = newPilots.filter((p) => !oldEmails.has(p.email));
  const removed = oldPilots.filter((p) => !newEmails.has(p.email));
  const staying = newPilots.filter((p) => oldEmails.has(p.email));
  const pilotsChanged = added.length > 0 || removed.length > 0;

  const updated = await db.bookingSlot.update({
    where: { id: slotId },
    data: {
      pilots: pilotsChanged
        ? {
            deleteMany: { email: { in: removed.map((p) => p.email) } },
            create: added.map(({ email, name, myweblogUserId }) => ({
              email,
              name,
              myweblogUserId,
            })),
          }
        : undefined,
      startsAt,
      durationMinutes: input.durationMinutes,
      allowAerobatic: input.allowAerobatic,
      bookingOpen: input.bookingOpen,
      publicNote:
        input.publicNote === undefined
          ? undefined
          : (input.publicNote?.trim() ?? null),
      internalNote:
        input.internalNote === undefined
          ? undefined
          : (input.internalNote?.trim() ?? null),
    },
  });

  // Changes to an empty slot are of no concern to the ASL.
  if (!(await slotHasBookings(slotId))) return updated;

  const onDuty = `Vakthavende ASL: ${pilotNames(newPilots)}`;
  if (added.length) {
    await notifyPilot(
      updated,
      `Du er satt som vakthavende ASL ${formatOsloDateTime(updated.startsAt)}`,
      onDuty,
      added,
    );
  }
  if (removed.length) {
    await notifyPilot(
      slot,
      `Du er ikke lenger vakthavende ASL ${formatOsloDateTime(slot.startsAt)}`,
      onDuty,
      removed,
    );
  }
  if (staying.length && (startsAt || pilotsChanged)) {
    await notifyPilot(
      updated,
      startsAt
        ? `Slot flyttet fra ${formatOsloDateTime(slot.startsAt)} til ${formatOsloDateTime(updated.startsAt)}`
        : `Endring i vakthavende ASL ${formatOsloDateTime(updated.startsAt)}`,
      onDuty,
      staying,
    );
  }
  return updated;
}

/** Bookings that mean someone is (or may be) coming on the slot. */
const BOOKED_STATUSES: Booking["status"][] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "COMPLETED",
];

/**
 * Removes a slot nobody has booked. No one is told: there is no customer, and
 * the ASL only hears about booked slots. A slot with bookings must be
 * cancelled instead, so the customers are refunded and get an e-mail.
 */
export async function deleteSlot(slotId: string) {
  await db.$transaction(async (tx) => {
    const slot = await lockSlot(tx, slotId);
    const bookings = await tx.booking.findMany({
      where: { slotId },
      select: { status: true },
    });
    if (bookings.some((b) => BOOKED_STATUSES.includes(b.status))) {
      throw new BookingError(
        "PRECONDITION_FAILED",
        "Slot har bookinger og kan ikke slettes. Avlys slot i stedet, så kunden får beskjed.",
      );
    }
    if (bookings.some((b) => b.status === "CANCELLED")) {
      // Keep earlier cancelled bookings and their refunds for the record:
      // take the slot out of use instead of deleting it.
      if (slot.status !== "OPEN") {
        throw new BookingError(
          "PRECONDITION_FAILED",
          "Slot har tidligere bookinger og kan ikke slettes.",
        );
      }
      await tx.bookingSlot.update({
        where: { id: slotId },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancelReason: "Slettet av administrator uten bookinger.",
        },
      });
      return;
    }
    await tx.booking.deleteMany({
      where: { slotId, status: "PAYMENT_FAILED" },
    });
    await tx.bookingSlot.delete({ where: { id: slotId } });
  });
}

/** Weather (or other) cancellation of a whole slot: refunds every booking. */
export async function cancelSlot(
  slotId: string,
  reason: "WEATHER" | "ADMIN",
  clubNote: string,
  actor: string,
) {
  const note = requireClubNote(clubNote);
  const toCancel = await db.booking.count({
    where: { slotId, status: { in: ["PENDING_PAYMENT", "CONFIRMED"] } },
  });
  if (toCancel === 0) {
    // Cancelling is for telling customers; an empty slot is just deleted.
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Slot har ingen bookinger å avlyse. Slett det i stedet.",
    );
  }
  const { count } = await db.bookingSlot.updateMany({
    where: { id: slotId, status: "OPEN" },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelReason: note,
    },
  });
  if (!count)
    throw new BookingError(
      "CONFLICT",
      "Slot er allerede avlyst eller gjennomført.",
    );

  const bookings = await db.booking.findMany({
    where: { slotId, status: { in: ["PENDING_PAYMENT", "CONFIRMED"] } },
  });
  const results: { status: Booking["status"]; refunded: boolean }[] = [];
  for (const b of bookings) {
    // Keep going on errors so one failing booking never leaves the others
    // reserved and uninformed; failures are flagged with paymentError.
    try {
      const result = await cancelIfStillActive({
        bookingId: b.id,
        reason,
        note,
        actor,
        allowedStatuses: ["PENDING_PAYMENT", "CONFIRMED"],
        notifyPilot: false,
      });
      if (result) results.push({ status: b.status, refunded: result.refunded });
    } catch (error) {
      console.error(`[booking] could not cancel ${b.id}`, error);
      results.push({ status: b.status, refunded: false });
    }
  }
  const cancelledConfirmed = results.filter(
    (r) => r.status === "CONFIRMED",
  ).length;
  if (cancelledConfirmed > 0) {
    const slot = await db.bookingSlot.findUniqueOrThrow({
      where: { id: slotId },
    });
    await notifyPilot(
      slot,
      `Slot ${formatOsloDateTime(slot.startsAt)} er avlyst (${cancellationLabel(reason).toLowerCase()})`,
      `${cancelledConfirmed} booking(er) er refundert og kundene er varslet.\nBegrunnelse: ${note}`,
    );
  }
  return {
    cancelled: results.length,
    refundFailures: results.filter((r) => !r.refunded).length,
  };
}

/** Admin confirms the flights were carried out; reserved payments are captured. */
export async function completeSlot(slotId: string, actor: string) {
  const { count } = await db.bookingSlot.updateMany({
    where: { id: slotId, status: "OPEN" },
    data: { status: "COMPLETED", completedAt: new Date() },
  });
  if (!count)
    throw new BookingError(
      "CONFLICT",
      "Slot er allerede avlyst eller gjennomført.",
    );

  // Unpaid leftovers can no longer be flown.
  const pending = await db.booking.findMany({
    where: { slotId, status: "PENDING_PAYMENT" },
  });
  for (const b of pending) {
    try {
      await cancelIfStillActive({
        bookingId: b.id,
        reason: "ADMIN",
        note: "Betaling ble ikke fullført før turen.",
        actor,
        allowedStatuses: ["PENDING_PAYMENT"],
        notifyPilot: false,
      });
    } catch (error) {
      console.error(`[booking] could not cancel pending ${b.id}`, error);
    }
  }

  const bookings = await db.booking.findMany({
    where: { slotId, status: "CONFIRMED" },
    include: { slot: true },
  });
  let failures = 0;
  for (const b of bookings) {
    if (!(await captureBooking(b, actor))) failures++;
  }
  return { completed: bookings.length - failures, captureFailures: failures };
}

/**
 * E-mails each ASL on duty for a booked slot that day one overview of who
 * comes when. Returns the names of the ASLs it was sent to.
 */
export async function sendPilotDayOverview(date: string) {
  const dayStart = osloToUtc(date, "00:00");
  const slots = (
    await db.bookingSlot.findMany({
      where: {
        startsAt: {
          gte: dayStart,
          lt: new Date(dayStart.getTime() + 36 * 60 * MS_PER_MINUTE),
        },
        bookings: { some: { status: { in: ["CONFIRMED", "COMPLETED"] } } },
      },
      include: { pilots: { orderBy: { createdAt: "asc" } } },
      orderBy: { startsAt: "asc" },
    })
  ).filter((s) => osloDateKey(s.startsAt) === date);
  if (slots.length === 0) {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Ingen bookinger denne dagen. ASL får e-post når noen booker.",
    );
  }
  const pilots = new Map<string, PilotRef>();
  for (const pilot of slots.flatMap((s) => s.pilots)) {
    if (!pilots.has(pilot.email)) pilots.set(pilot.email, pilot);
  }
  const recipients = [...pilots.values()];
  const ok = await notifyPilot(
    slots[0]!,
    "Oversikt over opplevelsesturer",
    undefined,
    recipients,
  );
  if (!ok)
    throw new BookingError(
      "INTERNAL_SERVER_ERROR",
      "E-posten kunne ikke sendes.",
    );
  return { sentTo: pilotNames(recipients) };
}

// ---------------------------------------------------------------------------
// Admin: bookings
// ---------------------------------------------------------------------------

export async function adminCancelBooking(
  bookingId: string,
  reason: "WEATHER" | "ADMIN",
  clubNote: string,
  actor: string,
) {
  return cancelBookingInternal({
    bookingId,
    reason,
    note: requireClubNote(clubNote),
    actor,
    allowedStatuses: ["PENDING_PAYMENT", "CONFIRMED", "PAYMENT_FAILED"],
    notifyPilot: true,
  });
}

export async function adminRefundCompleted(
  bookingId: string,
  clubNote: string,
  actor: string,
) {
  return cancelBookingInternal({
    bookingId,
    reason: "ADMIN",
    note: requireClubNote(clubNote),
    actor,
    allowedStatuses: ["COMPLETED"],
    notifyPilot: false,
  });
}

export async function adminCompleteBooking(bookingId: string, actor: string) {
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { slot: true },
  });
  if (!booking) throw new BookingError("NOT_FOUND", "Fant ikke booking.");
  if (booking.status !== "CONFIRMED") {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Bare bekreftede bookinger kan markeres som gjennomført.",
    );
  }
  const ok = await captureBooking(booking, actor);
  if (!ok)
    throw new BookingError(
      "INTERNAL_SERVER_ERROR",
      "Trekk i Vipps feilet. Se hendelsesloggen.",
    );
}

export async function adminRetryRelease(bookingId: string, actor: string) {
  const booking = await db.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new BookingError("NOT_FOUND", "Fant ikke booking.");
  if (booking.status !== "CANCELLED") {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Bare avlyste bookinger kan refunderes på nytt.",
    );
  }
  const ok = await releaseFunds(booking, actor);
  if (!ok)
    throw new BookingError(
      "INTERNAL_SERVER_ERROR",
      "Refusjon feilet igjen. Se hendelsesloggen.",
    );
}

export async function moveBooking(
  bookingId: string,
  targetSlotId: string,
  actor: string,
  opts: { enforceBookingWindow?: boolean } = {},
) {
  const now = new Date();
  const { booking, fromSlot } = await db.$transaction(async (tx) => {
    const current = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { slot: true },
    });
    if (!current) throw new BookingError("NOT_FOUND", "Fant ikke booking.");
    if (current.status !== "CONFIRMED") {
      throw new BookingError(
        "PRECONDITION_FAILED",
        "Bare bekreftede bookinger kan flyttes.",
      );
    }
    if (current.slotId === targetSlotId) {
      throw new BookingError(
        "BAD_REQUEST",
        "Bookingen er allerede på dette tidspunktet.",
      );
    }
    const target = await lockSlot(tx, targetSlotId);
    if (target.status !== "OPEN")
      throw new BookingError("CONFLICT", "Valgt tidspunkt er ikke åpent.");
    if (
      opts.enforceBookingWindow &&
      (!target.bookingOpen || !isWithinBookingWindow(target.startsAt, now))
    ) {
      throw new BookingError("CONFLICT", "Valgt tidspunkt kan ikke bookes.");
    }
    if (current.experienceType === "AEROBATIC" && !target.allowAerobatic) {
      throw new BookingError(
        "BAD_REQUEST",
        "Akrobatikk er ikke tilgjengelig på valgt tidspunkt.",
      );
    }
    const taken = await tx.booking.count({
      where: { slotId: target.id, ...seatTakenWhere(now) },
    });
    if (taken >= target.capacity)
      throw new BookingError("CONFLICT", "Valgt tidspunkt er fullbooket.");
    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: { slotId: target.id, reminderSentAt: null },
      include: { slot: true },
    });
    await addEvent(
      tx,
      bookingId,
      "MOVED",
      `Flyttet fra ${formatOsloDateTime(current.slot.startsAt)} til ${formatOsloDateTime(target.startsAt)}.`,
      actor,
    );
    return { booking: updated, fromSlot: current.slot };
  });

  await emailBookingMoved(booking, tokenFor(booking), fromSlot.startsAt);
  await notifyPilot(
    fromSlot,
    `Booking flyttet bort fra ${formatOsloDateTime(fromSlot.startsAt)}`,
    `Ny tid: ${formatOsloDateTime(booking.slot.startsAt)}\n${describeBookingForPilot(booking)}`,
  );
  await notifyPilot(
    booking.slot,
    `Booking flyttet til ${formatOsloDateTime(booking.slot.startsAt)}`,
    describeBookingForPilot(booking),
  );
  return booking;
}

export async function adminUpdateBooking(
  bookingId: string,
  input: Partial<CustomerUpdateInput> & {
    email?: string;
    internalNote?: string | null;
  },
  actor: string,
) {
  const booking = await db.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new BookingError("NOT_FOUND", "Fant ikke booking.");
  const updated = await db.booking.update({
    where: { id: bookingId },
    data: {
      contactName: input.contactName?.trim(),
      email: input.email?.trim().toLowerCase(),
      phone: input.phone?.trim(),
      passengerName: input.passengerName?.trim(),
      passengerWeightKg: input.passengerWeightKg,
      comment:
        input.comment === undefined
          ? undefined
          : (input.comment?.trim() ?? null),
      internalNote:
        input.internalNote === undefined
          ? undefined
          : (input.internalNote?.trim() ?? null),
    },
    include: { slot: true },
  });
  await addEvent(
    db,
    bookingId,
    "UPDATED",
    "Opplysninger oppdatert av administrator.",
    actor,
  );
  if (
    updated.status === "CONFIRMED" &&
    updated.slot.status === "OPEN" &&
    updated.slot.startsAt > new Date()
  ) {
    await notifyPilot(
      updated.slot,
      `Opplysninger endret for ${updated.passengerName}`,
      describeBookingForPilot(updated),
    );
  }
  return updated;
}

/** Marks a payment problem as handled (e.g. resolved manually in the Vipps portal). */
export async function clearPaymentError(bookingId: string, actor: string) {
  const booking = await db.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new BookingError("NOT_FOUND", "Fant ikke booking.");
  if (!booking.paymentError) return booking;
  const updated = await db.booking.update({
    where: { id: bookingId },
    data: { paymentError: null },
  });
  await addEvent(
    db,
    bookingId,
    "PAYMENT_ERROR_CLEARED",
    `Betalingsfeil markert som håndtert: ${booking.paymentError}`,
    actor,
  );
  return updated;
}

/** Re-sends the confirmation; with `rotate` all old management links stop working. */
export async function adminResendConfirmation(
  bookingId: string,
  rotate: boolean,
  actor: string,
) {
  const existing = await db.booking.findUnique({ where: { id: bookingId } });
  if (existing?.status !== "CONFIRMED") {
    throw new BookingError(
      "PRECONDITION_FAILED",
      "Bekreftelse kan bare sendes for bekreftede bookinger.",
    );
  }
  const booking = await db.booking.update({
    where: { id: bookingId },
    data: rotate ? { tokenVersion: { increment: 1 } } : {},
    include: { slot: true },
  });
  await emailBookingConfirmed(booking, tokenFor(booking));
  await addEvent(
    db,
    bookingId,
    "EMAIL",
    rotate
      ? "Ny administrasjonslenke sendt (gamle lenker ugyldige)."
      : "Bekreftelse sendt på nytt.",
    actor,
  );
}

// ---------------------------------------------------------------------------
// Scheduled jobs
// ---------------------------------------------------------------------------

/**
 * Daily/periodic housekeeping: reconcile stale unpaid bookings with Vipps and
 * send day-before reminders to customers and duty pilots.
 */
export async function runBookingJobs(now = new Date()) {
  const stale = await db.booking.findMany({
    where: { status: "PENDING_PAYMENT", holdExpiresAt: { lt: now } },
    select: { reference: true },
    take: 100,
  });
  for (const b of stale) await syncPayment(b.reference);

  const tomorrowKey = osloDateKey(
    new Date(now.getTime() + 24 * 60 * MS_PER_MINUTE),
  );
  const tomorrowStart = osloToUtc(tomorrowKey, "00:00");
  const tomorrowEnd = new Date(
    tomorrowStart.getTime() + 26 * 60 * MS_PER_MINUTE,
  );
  const window = { gte: tomorrowStart, lt: tomorrowEnd };

  const reminders = await db.booking.findMany({
    where: {
      status: "CONFIRMED",
      reminderSentAt: null,
      slot: { startsAt: window, status: "OPEN" },
    },
    include: { slot: true },
  });
  let customerReminders = 0;
  for (const b of reminders) {
    if (osloDateKey(b.slot.startsAt) !== tomorrowKey) continue;
    if (await emailBookingReminder(b, tokenFor(b))) {
      await db.booking.update({
        where: { id: b.id },
        data: { reminderSentAt: now },
      });
      customerReminders++;
    }
  }

  // The ASL gets tomorrow's passenger list once booking for tomorrow has
  // closed (20:00), so the list is final. Earlier runs leave it for later.
  const bookingClosedForTomorrow =
    now >=
    osloToUtc(shiftDateKey(tomorrowKey, -1), BOOKING_CLOSES_DAY_BEFORE_AT);
  const slots = !bookingClosedForTomorrow
    ? []
    : await db.bookingSlot.findMany({
        where: {
          status: "OPEN",
          pilotReminderSentAt: null,
          startsAt: window,
          // No reminder for empty slots; the ASL only needs to know who comes.
          bookings: { some: { status: "CONFIRMED" } },
        },
        include: { pilots: true },
      });
  // Each ASL gets one list with the whole day, even with several slots.
  const sentPilots = new Set<string>();
  for (const slot of slots) {
    if (osloDateKey(slot.startsAt) !== tomorrowKey) continue;
    let allSent = true;
    for (const pilot of slot.pilots) {
      if (sentPilots.has(pilot.email)) continue;
      if (
        await notifyPilot(
          slot,
          "Passasjerer i morgen – du er vakthavende ASL",
          undefined,
          [pilot],
        )
      ) {
        sentPilots.add(pilot.email);
      } else {
        allSent = false;
      }
    }
    if (!allSent) continue;
    await db.bookingSlot.update({
      where: { id: slot.id },
      data: { pilotReminderSentAt: now },
    });
  }

  return {
    reconciled: stale.length,
    customerReminders,
    pilotReminders: sentPilots.size,
  };
}
