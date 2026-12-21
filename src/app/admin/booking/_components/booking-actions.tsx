"use client";

import { useState } from "react";

import {
  BOOKING_STATUS_LABELS,
  CANCELLATION_REASON_LABELS,
  formatNok,
} from "@/lib/booking/config";
import { api } from "@/trpc/react";
import { BookingDetails } from "./booking-details";
import { MoveBookingForm } from "./move-booking-form";
import {
  type AdminBooking,
  dangerButton,
  inputClass,
  labelClass,
  Notice,
  primaryButton,
  secondaryButton,
  useInvalidateBookingAdmin,
  useNotice,
} from "./shared";

type Mode = null | "cancel" | "move" | "resend" | "refund";

export function BookingActions({
  booking,
  detailsInitiallyOpen = false,
}: {
  booking: AdminBooking;
  detailsInitiallyOpen?: boolean;
}) {
  const invalidate = useInvalidateBookingAdmin();
  const { notice, ok, fail, clear } = useNotice();
  const [mode, setMode] = useState<Mode>(null);
  const [showDetails, setShowDetails] = useState(detailsInitiallyOpen);
  const [reason, setReason] = useState<"WEATHER" | "ADMIN">("ADMIN");
  const [note, setNote] = useState("");
  const [rotateLink, setRotateLink] = useState(false);

  const done = async (text: string) => {
    ok(text);
    setMode(null);
    setNote("");
    await invalidate();
  };

  const cancelBooking = api.bookingAdmin.cancelBooking.useMutation({
    onSuccess: (r) =>
      done(
        r.refunded
          ? "Booking avlyst og pengene frigitt/refundert. Kunden og piloten er varslet."
          : "Booking avlyst, men refusjonen feilet – prøv igjen fra «Trenger oppfølging».",
      ),
    onError: fail,
  });
  const completeBooking = api.bookingAdmin.completeBooking.useMutation({
    onSuccess: () =>
      done("Booking markert som gjennomført og trukket i Vipps."),
    onError: fail,
  });
  const refundCompleted = api.bookingAdmin.refundCompletedBooking.useMutation({
    onSuccess: (r) =>
      done(
        r.refunded
          ? "Beløpet er refundert og kunden er varslet."
          : "Bookingen er avlyst, men refusjonen feilet – prøv igjen.",
      ),
    onError: fail,
  });
  const retryRelease = api.bookingAdmin.retryRelease.useMutation({
    onSuccess: () => done("Refusjon/frigjøring fullført."),
    onError: fail,
  });
  const resend = api.bookingAdmin.resendConfirmation.useMutation({
    onSuccess: () =>
      done(
        rotateLink
          ? "Ny bekreftelse med ny lenke sendt. Gamle lenker virker ikke lenger."
          : "Bekreftelse sendt på nytt.",
      ),
    onError: fail,
  });
  const syncPayment = api.bookingAdmin.syncPayment.useMutation({
    onSuccess: (r) =>
      done(
        r
          ? `Betaling synkronisert. Status: ${BOOKING_STATUS_LABELS[r.status]}${r.paymentState ? ` (Vipps: ${r.paymentState})` : ""}.`
          : "Fant ikke bookingen.",
      ),
    onError: fail,
  });
  const moveBooking = api.bookingAdmin.moveBooking.useMutation({
    onSuccess: () =>
      done("Booking flyttet. Kunden og pilotene er varslet på e-post."),
    onError: fail,
  });

  const busy =
    cancelBooking.isPending ||
    completeBooking.isPending ||
    refundCompleted.isPending ||
    retryRelease.isPending ||
    resend.isPending ||
    syncPayment.isPending ||
    moveBooking.isPending;

  const status = booking.status;
  const canCancel =
    status === "PENDING_PAYMENT" ||
    status === "CONFIRMED" ||
    status === "PAYMENT_FAILED";
  const toggle = (m: Exclude<Mode, null>) => {
    clear();
    setMode(mode === m ? null : m);
  };
  const who = `${booking.passengerName} (${booking.contactName})`;

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={secondaryButton}
          aria-expanded={showDetails}
          onClick={() => setShowDetails((v) => !v)}
        >
          {showDetails ? "Skjul detaljer" : "Detaljer"}
        </button>
        {status === "CONFIRMED" && (
          <>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    `Marker ${who} som gjennomført?\n\n${formatNok(booking.priceOre - booking.capturedOre)} trekkes i Vipps.`,
                  )
                ) {
                  clear();
                  completeBooking.mutate({ id: booking.id });
                }
              }}
            >
              Marker gjennomført
            </button>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              aria-expanded={mode === "move"}
              onClick={() => toggle("move")}
            >
              Flytt
            </button>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              aria-expanded={mode === "resend"}
              onClick={() => toggle("resend")}
            >
              Send bekreftelse på nytt
            </button>
          </>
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
        {status === "CANCELLED" && booking.paymentError && (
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
        {canCancel && (
          <button
            type="button"
            className={dangerButton}
            disabled={busy}
            aria-expanded={mode === "cancel"}
            onClick={() => toggle("cancel")}
          >
            Avlys og refunder
          </button>
        )}
        {status === "COMPLETED" && (
          <button
            type="button"
            className={dangerButton}
            disabled={busy}
            aria-expanded={mode === "refund"}
            onClick={() => toggle("refund")}
          >
            Refunder
          </button>
        )}
      </div>

      {mode === "cancel" && (
        <form
          className="flex flex-col gap-3 rounded-md border border-[#c55f3b]/30 bg-[#c55f3b]/5 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            if (
              confirm(
                `Avlyse bookingen til ${who}?\n\nPengene frigis/refunderes og kunden og piloten varsles på e-post.`,
              )
            ) {
              cancelBooking.mutate({
                id: booking.id,
                reason,
                note: note.trim(),
              });
            }
          }}
        >
          <label className={labelClass}>
            Årsak
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as "WEATHER" | "ADMIN")}
              className={inputClass}
            >
              <option value="WEATHER">
                {CANCELLATION_REASON_LABELS.WEATHER}
              </option>
              <option value="ADMIN">{CANCELLATION_REASON_LABELS.ADMIN}</option>
            </select>
          </label>
          <ClubNoteField value={note} onChange={setNote} />
          <FormButtons
            submitLabel={
              cancelBooking.isPending ? "Avlyser …" : "Avlys og refunder"
            }
            disabled={busy}
            danger
            onCancel={() => setMode(null)}
          />
        </form>
      )}

      {mode === "refund" && (
        <form
          className="flex flex-col gap-3 rounded-md border border-[#c55f3b]/30 bg-[#c55f3b]/5 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            if (
              confirm(
                `Refundere ${formatNok(booking.capturedOre - booking.refundedOre)} til ${who}?\n\nBookingen settes til avlyst og kunden varsles.`,
              )
            ) {
              refundCompleted.mutate({
                id: booking.id,
                note: note.trim(),
              });
            }
          }}
        >
          <ClubNoteField value={note} onChange={setNote} />
          <FormButtons
            submitLabel={
              refundCompleted.isPending ? "Refunderer …" : "Refunder"
            }
            disabled={busy}
            danger
            onCancel={() => setMode(null)}
          />
        </form>
      )}

      {mode === "resend" && (
        <form
          className="flex flex-col gap-3 rounded-md border border-black/10 bg-[#f7f4ee] p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (
              !rotateLink ||
              confirm(
                "Lage ny lenke? Alle tidligere tilsendte administrasjonslenker slutter å virke.",
              )
            ) {
              resend.mutate({ id: booking.id, rotateLink });
            }
          }}
        >
          <p className="text-sm">
            Sender bekreftelsen med lenke til administrasjon av bookingen til{" "}
            <strong>{booking.email}</strong>.
          </p>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={rotateLink}
              onChange={(e) => setRotateLink(e.target.checked)}
              className="h-4 w-4"
            />
            Ny lenke (gamle lenker slutter å virke)
          </label>
          <FormButtons
            submitLabel={resend.isPending ? "Sender …" : "Send bekreftelse"}
            disabled={busy}
            onCancel={() => setMode(null)}
          />
        </form>
      )}

      {mode === "move" && (
        <MoveBookingForm
          booking={booking}
          isPending={moveBooking.isPending}
          onCancel={() => setMode(null)}
          onMove={(targetSlotId, label) => {
            if (
              confirm(
                `Flytte ${who} til ${label}?\n\nKunden og pilot(ene) varsles på e-post.`,
              )
            ) {
              moveBooking.mutate({ id: booking.id, targetSlotId });
            }
          }}
        />
      )}

      <Notice notice={notice} onClose={clear} />

      {showDetails && <BookingDetails bookingId={booking.id} />}
    </div>
  );
}

function FormButtons({
  submitLabel,
  disabled,
  danger = false,
  onCancel,
}: {
  submitLabel: string;
  disabled: boolean;
  danger?: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex gap-2">
      <button
        type="submit"
        disabled={disabled}
        className={
          danger
            ? "rounded-full bg-[#c55f3b] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#a94e2f] disabled:opacity-60"
            : primaryButton
        }
      >
        {submitLabel}
      </button>
      <button type="button" className={secondaryButton} onClick={onCancel}>
        Avbryt
      </button>
    </div>
  );
}

/** Required reason when the club cancels; the customer sees it everywhere. */
function ClubNoteField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={labelClass}>
      Begrunnelse til kunden
      <textarea
        rows={2}
        required
        maxLength={1000}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
      <span className="text-xs font-normal text-[#4f5a54]">
        Vises på kundens bookingside, i e-posten til kunden og her i admin.
      </span>
    </label>
  );
}
