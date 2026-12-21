"use client";

import {
  CANCELLATION_REASON_LABELS,
  EXPERIENCES,
  formatNok,
} from "@/lib/booking/config";
import { BookingActions } from "./booking-actions";
import { type AdminBooking, BookingStatusBadge } from "./shared";

export function PaymentSummary({ booking }: { booking: AdminBooking }) {
  const parts = [
    { label: "Reservert", value: booking.authorizedOre },
    { label: "Trukket", value: booking.capturedOre },
    { label: "Refundert", value: booking.refundedOre },
    { label: "Frigitt", value: booking.cancelledOre },
  ].filter((p) => p.value > 0);

  return (
    <span className="text-xs text-[#4f5a54]">
      {parts.length === 0
        ? "Ingen betaling registrert"
        : parts.map((p) => `${p.label} ${formatNok(p.value)}`).join(" · ")}
    </span>
  );
}

export function ContactInfo({ booking }: { booking: AdminBooking }) {
  return (
    <span className="flex flex-col text-sm">
      <span>{booking.contactName}</span>
      <a
        href={`tel:${booking.phone.replace(/\s+/g, "")}`}
        className="text-[#13251f] underline decoration-black/20 hover:decoration-black"
      >
        {booking.phone}
      </a>
      <a
        href={`mailto:${booking.email}`}
        className="break-all text-[#13251f] underline decoration-black/20 hover:decoration-black"
      >
        {booking.email}
      </a>
    </span>
  );
}

/** Why a cancelled booking was cancelled, with the club's reason if any. */
export function CancellationInfo({
  booking,
  className = "",
}: {
  booking: Pick<
    AdminBooking,
    "status" | "cancellationReason" | "cancellationNote"
  >;
  className?: string;
}) {
  if (booking.status !== "CANCELLED" || !booking.cancellationReason) {
    return null;
  }
  return (
    <p className={`text-sm whitespace-pre-line ${className}`}>
      <span className="font-semibold">
        {CANCELLATION_REASON_LABELS[booking.cancellationReason]}
        {booking.cancellationNote ? ": " : ""}
      </span>
      {booking.cancellationNote}
    </p>
  );
}

/** A booking inside a slot card: summary plus actions. */
export function BookingItem({ booking }: { booking: AdminBooking }) {
  const experience = EXPERIENCES[booking.experienceType];
  const muted =
    booking.status === "CANCELLED" || booking.status === "PAYMENT_FAILED";

  return (
    <div
      className={`rounded-md border p-3 ${
        booking.paymentError
          ? "border-[#c55f3b]/50 bg-[#c55f3b]/5"
          : "border-black/10 bg-white"
      } ${muted && !booking.paymentError ? "opacity-75" : ""}`}
    >
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg leading-snug font-semibold">
              {booking.passengerName}{" "}
              <span className="text-base font-normal text-[#4f5a54]">
                ({booking.passengerWeightKg} kg)
              </span>
            </p>
            <BookingStatusBadge booking={booking} />
          </div>
          <p className="text-sm text-[#4f5a54]">
            {experience.label} · {formatNok(booking.priceOre)}
          </p>
          <PaymentSummary booking={booking} />
          <CancellationInfo booking={booking} className="mt-1" />
          {booking.comment && (
            <p className="mt-1 text-sm whitespace-pre-line">
              <span className="font-semibold">Kommentar: </span>
              {booking.comment}
            </p>
          )}
          {booking.internalNote && (
            <p className="mt-1 text-sm whitespace-pre-line text-[#4f5a54]">
              <span className="font-semibold">Internt: </span>
              {booking.internalNote}
            </p>
          )}
        </div>
        <ContactInfo booking={booking} />
      </div>

      {booking.paymentError && (
        <p
          role="alert"
          className="mt-2 rounded-md bg-[#c55f3b]/10 px-3 py-2 text-sm font-semibold text-[#9c3f1f]"
        >
          Betalingsfeil: {booking.paymentError}
        </p>
      )}

      <BookingActions booking={booking} />
    </div>
  );
}
