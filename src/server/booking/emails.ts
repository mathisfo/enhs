import { env } from "@/env";
import {
  CANCELLATION_REASON_LABELS,
  CUSTOMER_CANCELLATION_LIMIT_HOURS,
  EXPERIENCES,
  formatNok,
  MAX_PASSENGER_WEIGHT_KG,
} from "@/lib/booking/config";
import { giftCardValidUntil } from "@/lib/booking/booking-window";
import {
  formatOsloDate,
  formatOsloDateTime,
  formatOsloTime,
} from "@/lib/booking/oslo-time";
import { absoluteUrl } from "@/server/app-url";
import { sendEmail } from "@/server/email/send";
import {
  type Booking,
  type BookingSlot,
  type CancellationReason,
  type GiftCard,
} from "../../../generated/prisma";

const CLUB_SIGNATURE = `\n\nVennlig hilsen\nSeilflygruppa, Drammen Flyklubb\nHokksund flyplass (ENHS)\nseilfly.drammenflyklubb@gmail.com`;
const CLUB_REPLY_TO = "seilfly.drammenflyklubb@gmail.com";

type BookingWithSlot = Booking & { slot: BookingSlot };

function bookingSummary(b: BookingWithSlot): string {
  return [
    `Tidspunkt: ${formatOsloDateTime(b.slot.startsAt)}`,
    `Tur: ${EXPERIENCES[b.experienceType].label}`,
    `Passasjer: ${b.passengerName} (${b.passengerWeightKg} kg)`,
    `Pris: ${formatNok(b.priceOre)}`,
    `Referanse: ${b.reference}`,
  ].join("\n");
}

function pilotLine(b: Booking): string {
  const lines = [
    `• ${EXPERIENCES[b.experienceType].label} – ${b.passengerName}, ${b.passengerWeightKg} kg`,
    `  Kontakt: ${b.contactName}, tlf ${b.phone}, ${b.email}`,
  ];
  if (b.comment) lines.push(`  Kommentar: ${b.comment}`);
  return lines.join("\n");
}

export function manageUrl(token: string): string {
  return absoluteUrl(`/booking/administrer?token=${encodeURIComponent(token)}`);
}

export async function emailBookingConfirmed(b: BookingWithSlot, token: string) {
  return sendEmail({
    to: b.email,
    replyTo: CLUB_REPLY_TO,
    subject: `Bekreftet: seilflytur ${formatOsloDateTime(b.slot.startsAt)}`,
    text: `Hei ${b.contactName}!

Takk for bestillingen – opplevelsesturen med seilfly er bekreftet.

${bookingSummary(b)}
${b.slot.publicNote ? `\nInformasjon: ${b.slot.publicNote}\n` : ""}
Beløpet er reservert i Vipps og trekkes først når turen er gjennomført. Blir turen avlyst på grunn av vær, frigis/refunderes hele beløpet.

Møt opp på Hokksund flyplass i god tid før avtalt tidspunkt. Maks vekt for passasjer er ${MAX_PASSENGER_WEIGHT_KG} kg.

Administrer bookingen din (endre opplysninger, legg til kommentar eller avbestill):
${manageUrl(token)}
Du må oppgi e-postadressen ${b.email} for å åpne bookingen.

Du kan endre, flytte eller avbestille turen frem til ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før. Senere kan du bare avbestille, uten refusjon, frem til kl. 20 dagen før.${CLUB_SIGNATURE}`,
  });
}

export async function emailBookingCancelled(
  b: BookingWithSlot,
  reason: CancellationReason,
  note?: string | null,
  opts: { charged?: boolean } = {},
) {
  const weather = reason === "WEATHER";
  return sendEmail({
    to: b.email,
    replyTo: CLUB_REPLY_TO,
    subject: weather
      ? `Avlyst pga. vær: seilflytur ${formatOsloDateTime(b.slot.startsAt)}`
      : reason === "ADMIN"
        ? `Avlyst av klubben: seilflytur ${formatOsloDateTime(b.slot.startsAt)}`
        : `Avbestilt: seilflytur ${formatOsloDateTime(b.slot.startsAt)}`,
    text: `Hei ${b.contactName}!

${
  weather
    ? "Dessverre må vi avlyse opplevelsesturen din på grunn av værforholdene."
    : reason === "CUSTOMER"
      ? "Vi bekrefter at bookingen din er avbestilt."
      : reason === "OVERBOOKED"
        ? "Betalingen din kom dessverre etter at reservasjonstiden gikk ut, og tidspunktet ble booket av noen andre."
        : "Bookingen din er dessverre avlyst av klubben."
}
${note ? `\n${reason === "WEATHER" || reason === "ADMIN" ? "Begrunnelse fra klubben" : "Melding fra klubben"}: ${note}\n` : ""}
${bookingSummary(b)}

${
  opts.charged
    ? `Du avbestilte senere enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før turen. Etter vilkårene gis det da ikke refusjon, og beløpet på ${formatNok(b.priceOre)} er trukket i Vipps.`
    : "Hele beløpet blir frigitt/refundert i Vipps. Det kan ta noen virkedager før pengene er tilbake på kontoen din."
}
${weather || reason === "ADMIN" ? `\nDu er hjertelig velkommen til å booke et nytt tidspunkt: ${absoluteUrl("/booking")}` : ""}${CLUB_SIGNATURE}`,
  });
}

export async function emailBookingCompleted(b: BookingWithSlot) {
  return sendEmail({
    to: b.email,
    replyTo: CLUB_REPLY_TO,
    subject: "Takk for turen!",
    text: `Hei ${b.contactName}!

Takk for at du fløy med oss. Beløpet på ${formatNok(b.priceOre)} er nå trukket i Vipps.

${bookingSummary(b)}

Fikk du lyst på mer? Les om hvordan du kan bli seilflyger: ${absoluteUrl("/seilfly")}${CLUB_SIGNATURE}`,
  });
}

export async function emailBookingMoved(
  b: BookingWithSlot,
  token: string,
  from: Date,
) {
  return sendEmail({
    to: b.email,
    replyTo: CLUB_REPLY_TO,
    subject: `Nytt tidspunkt: seilflytur ${formatOsloDateTime(b.slot.startsAt)}`,
    text: `Hei ${b.contactName}!

Opplevelsesturen din er flyttet fra ${formatOsloDateTime(from)} til ${formatOsloDateTime(b.slot.startsAt)}.

${bookingSummary(b)}

Administrer bookingen: ${manageUrl(token)}${CLUB_SIGNATURE}`,
  });
}

export async function emailBookingReminder(b: BookingWithSlot, token: string) {
  return sendEmail({
    to: b.email,
    replyTo: CLUB_REPLY_TO,
    subject: `Påminnelse: seilflytur ${formatOsloDateTime(b.slot.startsAt)}`,
    text: `Hei ${b.contactName}!

Vi gleder oss til å se deg på Hokksund flyplass i morgen.

${bookingSummary(b)}
${b.slot.publicNote ? `\nInformasjon: ${b.slot.publicNote}\n` : ""}
Flyging er avhengig av været. Hvis vi må avlyse, får du beskjed på e-post og hele beløpet frigis.

Administrer bookingen: ${manageUrl(token)}${CLUB_SIGNATURE}`,
  });
}

export async function emailManageLinks(
  email: string,
  items: { booking: BookingWithSlot; token: string }[],
) {
  return sendEmail({
    to: email,
    replyTo: CLUB_REPLY_TO,
    subject: "Lenker til dine seilflybookinger",
    text: `Hei!

Her er lenkene til bookingene som er registrert på ${email}:

${items
  .map(
    ({ booking, token }) =>
      `${formatOsloDateTime(booking.slot.startsAt)} – ${EXPERIENCES[booking.experienceType].label}\n${manageUrl(token)}`,
  )
  .join("\n\n")}

Har du ikke bedt om denne e-posten, kan du se bort fra den.${CLUB_SIGNATURE}`,
  });
}

// ---------------------------------------------------------------------------
// Vakthavende pilot (ASL)
// ---------------------------------------------------------------------------

export type PilotDaySlot = BookingSlot & {
  bookings: Booking[];
  pilots: { email: string; name: string | null }[];
};

const isActiveForPilot = (b: Booking) =>
  b.status === "CONFIRMED" || b.status === "COMPLETED";

/**
 * Who comes when: only slots with bookings, since the ASL has nothing to do
 * for an empty slot. Exported for tests.
 */
export function pilotOverviewText(slots: PilotDaySlot[]): string {
  const booked = slots
    .map((slot) => ({ slot, active: slot.bookings.filter(isActiveForPilot) }))
    .filter(({ active }) => active.length > 0);
  if (booked.length === 0) return "Ingen bookinger.";
  return booked
    .map(({ slot, active }) => {
      const header = `${formatOsloTime(slot.startsAt)} (${slot.durationMinutes} min)${slot.status === "COMPLETED" ? " – GJENNOMFØRT" : ""}`;
      const pilots = `  ASL: ${slot.pilots.map((p) => p.name ?? p.email).join(", ")}`;
      return `${header}\n${pilots}\n${active.map(pilotLine).join("\n")}`;
    })
    .join("\n\n");
}

/**
 * Who an e-mail to ASLs and admins really goes to. Outside production,
 * EMAIL_STAFF_REDIRECT sends it all to the developer instead, with a note
 * naming the intended recipients; in production it always goes to them.
 */
export function staffDelivery(
  intended: string[],
  redirect = env.NODE_ENV === "production"
    ? undefined
    : env.EMAIL_STAFF_REDIRECT,
): { to: string[]; note: string } {
  if (!redirect) return { to: intended, note: "" };
  return {
    to: [redirect],
    note: `[Lokal test: ville gått til ${intended.join(", ")}]\n\n`,
  };
}

/**
 * Notifies a duty pilot (ASL) about a booking change, always including who
 * comes when that day (booked slots only) so a single e-mail is enough.
 */
export async function emailPilotUpdate(opts: {
  pilotEmail: string;
  pilotName?: string | null;
  date: Date;
  headline: string;
  details?: string;
  daySlots: PilotDaySlot[];
}) {
  const delivery = staffDelivery([opts.pilotEmail]);
  return sendEmail({
    to: delivery.to,
    subject: `[Opplevelsestur] ${opts.headline} – ${formatOsloDate(opts.date)}`,
    text: `${delivery.note}Hei${opts.pilotName ? ` ${opts.pilotName}` : ""}!

${opts.headline}.
${opts.details ? `\n${opts.details}\n` : ""}
Hvem som kommer ${formatOsloDate(opts.date)} der du er vakthavende ASL:

${pilotOverviewText(opts.daySlots)}

Se alle bookinger i administrasjonen: ${absoluteUrl("/admin/booking")}

Denne e-posten er sendt automatisk fra bookingsystemet til Drammen Flyklubb.`,
  });
}

/**
 * Tells the booking admins (BOOKING_ADMIN_EMAIL) about a new booking or a
 * customer's own cancellation. Without an admin address nothing is sent.
 */
export async function emailAdminBookingEvent(
  event: "BOOKED" | "CANCELLED_BY_CUSTOMER",
  b: BookingWithSlot,
) {
  if (!env.BOOKING_ADMIN_EMAIL) return true;
  const delivery = staffDelivery([env.BOOKING_ADMIN_EMAIL]);
  const what = event === "BOOKED" ? "Ny booking" : "Avbestilt av kunde";
  const when = formatOsloDateTime(b.slot.startsAt);
  return sendEmail({
    to: delivery.to,
    subject: `[Opplevelsestur] ${what}: ${when} – ${b.passengerName}`,
    text: `${delivery.note}${what} ${when}.

${pilotLine(b)}
  Referanse: ${b.reference}
${
  event === "CANCELLED_BY_CUSTOMER"
    ? b.capturedOre > b.refundedOre
      ? `\nKunden avbestilte senere enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før. Ingen refusjon: ${formatNok(b.capturedOre - b.refundedOre)} er trukket i Vipps.\n`
      : "\nKunden har avbestilt selv, og reservasjonen i Vipps frigis.\n"
    : ""
}
Se bookingen i administrasjonen: ${absoluteUrl("/admin/booking")}

Denne e-posten er sendt automatisk fra bookingsystemet til Drammen Flyklubb.`,
  });
}

export function cancellationLabel(reason: CancellationReason): string {
  return CANCELLATION_REASON_LABELS[reason];
}

// ---------------------------------------------------------------------------
// Gavekort uten fast dato
// ---------------------------------------------------------------------------

export function giftCardUrl(token: string): string {
  return absoluteUrl(
    `/booking/gavekort/vis?token=${encodeURIComponent(token)}`,
  );
}

/** How the recipient uses the card; on the card, its page and the e-mail. */
export const GIFT_CARD_HOW_TO = `Ta kontakt med Seilflygruppa på ${CLUB_REPLY_TO} og oppgi gavekortnummeret, så avtaler vi et tidspunkt. Vi flyr mest fra slutten av april til september/oktober, vanligvis onsdag ettermiddag og i helgene.`;

function giftCardSummary(g: GiftCard): string {
  return [
    `Til: ${g.recipientName}`,
    `Tur: ${EXPERIENCES[g.experienceType].label}`,
    `Gavekortnummer: ${g.code}`,
    ...(g.paidAt
      ? [`Gyldig til og med: ${formatOsloDate(giftCardValidUntil(g.paidAt))}`]
      : []),
    `Betalt: ${formatNok(g.priceOre)}`,
    `Referanse: ${g.reference}`,
  ].join("\n");
}

export async function emailGiftCardPaid(g: GiftCard, token: string) {
  return sendEmail({
    to: g.email,
    replyTo: CLUB_REPLY_TO,
    subject: `Gavekort: ${EXPERIENCES[g.experienceType].label} til ${g.recipientName}`,
    text: `Hei ${g.buyerName}!

Takk for at du gir bort en opplevelsestur med seilfly. Betalingen er gjennomført i Vipps, og gavekortet er klart.

${giftCardSummary(g)}

Åpne og skriv ut gavekortet her:
${giftCardUrl(token)}

Slik bruker mottakeren gavekortet:
${GIFT_CARD_HOW_TO}

Gavekortet er gyldig i ett år fra kjøpsdatoen.${CLUB_SIGNATURE}`,
  });
}

export async function emailGiftCardRefunded(g: GiftCard) {
  return sendEmail({
    to: g.email,
    replyTo: CLUB_REPLY_TO,
    subject: `Gavekort refundert: ${EXPERIENCES[g.experienceType].label}`,
    text: `Hei ${g.buyerName}!

Gavekortet ${g.code} til ${g.recipientName} er kansellert, og ${formatNok(g.refundedOre)} er refundert i Vipps. Det kan ta noen virkedager før pengene er tilbake på kontoen din.

Gavekortet kan ikke lenger brukes.${CLUB_SIGNATURE}`,
  });
}

/** Tells the booking admins that a gift card was sold. */
export async function emailAdminGiftCardSold(g: GiftCard) {
  if (!env.BOOKING_ADMIN_EMAIL) return true;
  const delivery = staffDelivery([env.BOOKING_ADMIN_EMAIL]);
  return sendEmail({
    to: delivery.to,
    subject: `[Opplevelsestur] Gavekort solgt: ${EXPERIENCES[g.experienceType].label} til ${g.recipientName}`,
    text: `${delivery.note}Et gavekort uten dato er solgt og betalt i Vipps.

${giftCardSummary(g)}
Kjøper: ${g.buyerName}, tlf ${g.phone}, ${g.email}

Mottakeren tar kontakt med klubben for å avtale tidspunkt og oppgir gavekortnummeret. Merk gavekortet som brukt i administrasjonen når turen er avtalt:
${absoluteUrl("/admin/booking")}

Denne e-posten er sendt automatisk fra bookingsystemet til Drammen Flyklubb.`,
  });
}
