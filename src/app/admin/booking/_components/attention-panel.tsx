"use client";

import { formatNok } from "@/lib/booking/config";
import { formatOsloDateTime } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import {
  type AdminBookingWithSlot,
  BookingStatusBadge,
  Notice,
  secondaryButton,
  useInvalidateBookingAdmin,
  useNotice,
} from "./shared";

export function AttentionPanel() {
  const query = api.bookingAdmin.listBookings.useQuery({
    needsAttention: true,
    upcomingOnly: false,
    take: 100,
  });
  const bookings = query.data ?? [];
  const feedback = useNotice();

  if (query.isLoading) return null;

  if (query.error) {
    return (
      <p className="rounded-md bg-[#c55f3b]/10 px-4 py-2.5 text-sm text-[#9c3f1f]">
        {query.error.message}
      </p>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <Notice notice={feedback.notice} onClose={feedback.clear} />
        <p className="text-sm text-[#6f7d72]">
          ✓ Ingen bookinger trenger oppfølging.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="attention-heading"
      className="rounded-lg border border-[#c55f3b]/40 bg-[#c55f3b]/5 p-4 sm:p-6"
    >
      <h2 id="attention-heading" className="text-xl font-semibold">
        Trenger oppfølging ({bookings.length})
      </h2>
      <p className="mt-1 text-sm text-[#4f5a54]">
        Bookinger der trekk eller refusjon i Vipps feilet. Prøv igjen, eller
        synk betalingen hvis den er håndtert direkte i Vipps.
      </p>
      <div className="mt-3">
        <Notice notice={feedback.notice} onClose={feedback.clear} />
      </div>
      <ul className="mt-4 flex flex-col gap-3">
        {bookings.map((b) => (
          <li key={b.id}>
            <AttentionRow booking={b} feedback={feedback} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function AttentionRow({
  booking,
  feedback,
}: {
  booking: AdminBookingWithSlot;
  feedback: ReturnType<typeof useNotice>;
}) {
  const invalidate = useInvalidateBookingAdmin();
  const { ok, fail, clear } = feedback;
  const onSuccess = async (text: string) => {
    ok(`${booking.passengerName}: ${text}`);
    await invalidate();
  };

  const retryRelease = api.bookingAdmin.retryRelease.useMutation({
    onSuccess: () => onSuccess("Refusjon/frigjøring fullført."),
    onError: fail,
  });
  const completeBooking = api.bookingAdmin.completeBooking.useMutation({
    onSuccess: () => onSuccess("Beløpet er trukket i Vipps."),
    onError: fail,
  });
  const cancelBooking = api.bookingAdmin.cancelBooking.useMutation({
    onSuccess: (r) =>
      onSuccess(
        r.refunded
          ? "Booking avsluttet."
          : "Booking avsluttet, men frigjøring feilet.",
      ),
    onError: fail,
  });
  const syncPayment = api.bookingAdmin.syncPayment.useMutation({
    onSuccess: () => onSuccess("Betaling synkronisert."),
    onError: fail,
  });
  const clearError = api.bookingAdmin.clearPaymentError.useMutation({
    onSuccess: () => onSuccess("Markert som håndtert."),
    onError: fail,
  });
  const busy =
    retryRelease.isPending ||
    completeBooking.isPending ||
    cancelBooking.isPending ||
    clearError.isPending ||
    syncPayment.isPending;

  return (
    <div className="rounded-md border border-black/10 bg-white p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="text-sm">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{booking.passengerName}</span>
            <BookingStatusBadge booking={booking} />
            <span className="text-[#4f5a54]">
              {formatOsloDateTime(booking.slot.startsAt)} ·{" "}
              {formatNok(booking.priceOre)} · {booking.reference}
            </span>
          </p>
          <p className="mt-1 font-semibold text-[#9c3f1f]">
            {booking.paymentError}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {booking.status === "CANCELLED" && (
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => {
                clear();
                retryRelease.mutate({ id: booking.id });
              }}
            >
              {retryRelease.isPending ? "Prøver …" : "Prøv refusjon igjen"}
            </button>
          )}
          {booking.status === "CONFIRMED" && (
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    `Prøve å trekke ${formatNok(booking.priceOre - booking.capturedOre)} i Vipps på nytt?`,
                  )
                ) {
                  clear();
                  completeBooking.mutate({ id: booking.id });
                }
              }}
            >
              {completeBooking.isPending ? "Prøver …" : "Prøv trekk igjen"}
            </button>
          )}
          {booking.status === "PAYMENT_FAILED" && (
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    "Avslutte bookingen? Eventuell reservasjon i Vipps frigis, og kunden får e-post om at bookingen er avlyst.",
                  )
                ) {
                  clear();
                  cancelBooking.mutate({ id: booking.id, reason: "ADMIN" });
                }
              }}
            >
              {cancelBooking.isPending ? "Avslutter …" : "Avslutt booking"}
            </button>
          )}
          <button
            type="button"
            className={secondaryButton}
            disabled={busy}
            onClick={() => {
              clear();
              syncPayment.mutate({ id: booking.id });
            }}
          >
            {syncPayment.isPending ? "Synker …" : "Synk betaling"}
          </button>
          <button
            type="button"
            className={secondaryButton}
            disabled={busy}
            onClick={() => {
              if (
                confirm(
                  "Markere feilen som håndtert? Gjør dette bare hvis du har løst det manuelt, f.eks. i Vipps-portalen.",
                )
              ) {
                clear();
                clearError.mutate({ id: booking.id });
              }
            }}
          >
            {clearError.isPending ? "Lagrer …" : "Marker som håndtert"}
          </button>
        </div>
      </div>
    </div>
  );
}
