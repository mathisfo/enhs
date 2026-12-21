"use client";

import { useState } from "react";

import { CANCELLATION_REASON_LABELS } from "@/lib/booking/config";
import { formatOsloTime } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import { BookingItem } from "./booking-item";
import {
  type AdminSlot,
  cardClass,
  dangerButton,
  inputClass,
  labelClass,
  Notice,
  secondaryButton,
  slotCounts,
  SlotStateBadge,
  slotState,
  useInvalidateBookingAdmin,
  useNotice,
} from "./shared";
import { SlotEditForm } from "./slot-edit-form";

type Mode = null | "edit" | "WEATHER" | "ADMIN";

export function SlotCard({ slot }: { slot: AdminSlot }) {
  const invalidate = useInvalidateBookingAdmin();
  const { notice, ok, fail, clear } = useNotice();
  const [mode, setMode] = useState<Mode>(null);
  const [cancelNote, setCancelNote] = useState("");
  const [showInactive, setShowInactive] = useState(false);

  const now = new Date();
  const counts = slotCounts(slot, now);
  const state = slotState(slot, now);
  const endsAt = new Date(
    slot.startsAt.getTime() + slot.durationMinutes * 60_000,
  );
  const isOpen = slot.status === "OPEN";
  const canDelete = slot.bookings.every((b) => b.status === "PAYMENT_FAILED");
  const confirmedCount = slot.bookings.filter(
    (b) => b.status === "CONFIRMED",
  ).length;

  const isInactive = (b: AdminSlot["bookings"][number]) =>
    (b.status === "CANCELLED" || b.status === "PAYMENT_FAILED") &&
    !b.paymentError;
  const activeBookings = slot.bookings.filter((b) => !isInactive(b));
  const inactiveBookings = slot.bookings.filter(isInactive);

  const done = async (text: string) => {
    ok(text);
    setMode(null);
    await invalidate();
  };

  const updateSlot = api.bookingAdmin.updateSlot.useMutation({
    onSuccess: () => done("Slot oppdatert."),
    onError: fail,
  });
  const sendOverview = api.bookingAdmin.sendPilotOverview.useMutation({
    onSuccess: () =>
      done(
        `Oversikt sendt til ${slot.pilots.map((p) => p.name ?? p.email).join(", ")}.`,
      ),
    onError: fail,
  });
  const completeSlot = api.bookingAdmin.completeSlot.useMutation({
    onSuccess: (r) =>
      done(
        `Slot markert som gjennomført. ${r.completed} booking(er) trukket i Vipps.` +
          (r.captureFailures
            ? `\n${r.captureFailures} trekk feilet – se «Trenger oppfølging».`
            : ""),
      ),
    onError: fail,
  });
  const cancelSlot = api.bookingAdmin.cancelSlot.useMutation({
    onSuccess: (r) => {
      setCancelNote("");
      return done(
        `Slot avlyst. ${r.cancelled} booking(er) avlyst og refundert, kunder og ASL er varslet.` +
          (r.refundFailures
            ? `\n${r.refundFailures} refusjon(er) feilet – se «Trenger oppfølging».`
            : ""),
      );
    },
    onError: fail,
  });
  const reopenSlot = api.bookingAdmin.reopenSlot.useMutation({
    onSuccess: () => done("Slot gjenåpnet."),
    onError: fail,
  });
  const deleteSlot = api.bookingAdmin.deleteSlot.useMutation({
    onSuccess: () => invalidate(),
    onError: fail,
  });

  const busy =
    updateSlot.isPending ||
    sendOverview.isPending ||
    completeSlot.isPending ||
    cancelSlot.isPending ||
    reopenSlot.isPending ||
    deleteSlot.isPending;

  return (
    <article
      className={`${cardClass} p-4 sm:p-5`}
      aria-label={`Slot kl. ${formatOsloTime(slot.startsAt)}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">
            {formatOsloTime(slot.startsAt)}–{formatOsloTime(endsAt)}
            <span className="ml-2 text-sm font-normal text-[#6f7d72]">
              {slot.durationMinutes} min
            </span>
          </h3>
          <p className="mt-0.5 text-sm text-[#4f5a54]">
            Vakthavende ASL:{" "}
            {slot.pilots.length === 0
              ? "ingen"
              : slot.pilots.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 ? ", " : ""}
                    <a
                      href={`mailto:${p.email}`}
                      title={p.email}
                      className="underline decoration-black/20 hover:decoration-black"
                    >
                      {p.name ?? p.email}
                    </a>
                  </span>
                ))}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <SlotStateBadge state={state} />
          {slot.capacity > 1 && (
            <span className="rounded-full bg-black/5 px-2.5 py-0.5 font-semibold">
              {counts.booked}/{slot.capacity} booket
              {counts.pending ? ` · ${counts.pending} venter` : ""}
            </span>
          )}
          {/* Whether customers can book only matters while there is room. */}
          {state === "open" && (
            <span className="rounded-full bg-black/5 px-2.5 py-0.5 font-semibold">
              {slot.bookingOpen ? "Åpen for booking" : "Stengt for booking"}
            </span>
          )}
          <span className="rounded-full bg-black/5 px-2.5 py-0.5 font-semibold">
            {slot.allowAerobatic ? "Akrobatikk tillatt" : "Uten akrobatikk"}
          </span>
        </div>
      </header>

      {[slot.publicNote, slot.internalNote, slot.cancelReason].some(
        Boolean,
      ) && (
        <dl className="mt-3 grid gap-1 text-sm">
          {slot.cancelReason && (
            <div>
              <dt className="inline font-semibold">Avlysningsgrunn: </dt>
              <dd className="inline">{slot.cancelReason}</dd>
            </div>
          )}
          {slot.publicNote && (
            <div>
              <dt className="inline font-semibold">Offentlig merknad: </dt>
              <dd className="inline whitespace-pre-line">{slot.publicNote}</dd>
            </div>
          )}
          {slot.internalNote && (
            <div>
              <dt className="inline font-semibold">Intern merknad: </dt>
              <dd className="inline whitespace-pre-line">
                {slot.internalNote}
              </dd>
            </div>
          )}
        </dl>
      )}

      <BookedBy bookings={activeBookings} slotIsOpen={isOpen} />

      <div className="mt-4 flex flex-wrap gap-2">
        {isOpen && (
          <>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              aria-expanded={mode === "edit"}
              onClick={() => setMode(mode === "edit" ? null : "edit")}
            >
              Rediger
            </button>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => {
                clear();
                updateSlot.mutate({
                  id: slot.id,
                  bookingOpen: !slot.bookingOpen,
                });
              }}
            >
              {slot.bookingOpen ? "Steng for booking" : "Åpne for booking"}
            </button>
          </>
        )}
        <button
          type="button"
          className={secondaryButton}
          disabled={busy}
          onClick={() => {
            clear();
            sendOverview.mutate({ slotId: slot.id });
          }}
        >
          Send oversikt til ASL
        </button>
        {isOpen && (
          <>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => {
                const early =
                  slot.startsAt > now
                    ? "\n\nMerk: slot har ikke startet ennå."
                    : "";
                if (
                  confirm(
                    `Bekreft at slot ble gjennomført?\n\nAlle bekreftede bookinger trekkes i Vipps (${confirmedCount} stk). Ubetalte bookinger avlyses.${early}`,
                  )
                ) {
                  clear();
                  completeSlot.mutate({ id: slot.id });
                }
              }}
            >
              Bekreft gjennomført
            </button>
            <button
              type="button"
              className={dangerButton}
              disabled={busy}
              aria-expanded={mode === "WEATHER"}
              onClick={() => setMode(mode === "WEATHER" ? null : "WEATHER")}
            >
              Avlys pga. vær
            </button>
            <button
              type="button"
              className={dangerButton}
              disabled={busy}
              aria-expanded={mode === "ADMIN"}
              onClick={() => setMode(mode === "ADMIN" ? null : "ADMIN")}
            >
              Avlys (annen grunn)
            </button>
          </>
        )}
        {slot.status === "COMPLETED" && (
          <button
            type="button"
            className={secondaryButton}
            disabled={busy}
            onClick={() => {
              if (
                confirm(
                  "Gjenåpne slot? Trukne betalinger påvirkes ikke, men slot kan igjen redigeres og avlyses.",
                )
              ) {
                clear();
                reopenSlot.mutate({ id: slot.id });
              }
            }}
          >
            Gjenåpne
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            className={dangerButton}
            disabled={busy}
            onClick={() => {
              if (
                confirm(
                  `Slette slot kl. ${formatOsloTime(slot.startsAt)}? Dette kan ikke angres.`,
                )
              ) {
                clear();
                deleteSlot.mutate({ id: slot.id });
              }
            }}
          >
            Slett
          </button>
        )}
      </div>

      {mode === "edit" && (
        <SlotEditForm
          slot={slot}
          isPending={updateSlot.isPending}
          onCancel={() => setMode(null)}
          onSubmit={(data) => {
            clear();
            updateSlot.mutate({ id: slot.id, ...data });
          }}
        />
      )}

      {(mode === "WEATHER" || mode === "ADMIN") && (
        <form
          className="mt-4 flex flex-col gap-3 rounded-md border border-[#c55f3b]/30 bg-[#c55f3b]/5 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!cancelNote.trim()) return;
            if (
              confirm(
                `${CANCELLATION_REASON_LABELS[mode]}?\n\nAlle bookinger refunderes og kunder + ASL varsles.`,
              )
            ) {
              clear();
              cancelSlot.mutate({
                id: slot.id,
                reason: mode,
                note: cancelNote.trim(),
              });
            }
          }}
        >
          <p className="text-sm font-semibold">
            {CANCELLATION_REASON_LABELS[mode]} –{" "}
            {slot.bookings.length
              ? `${confirmedCount} bekreftet(e) booking(er) refunderes`
              : "ingen bookinger"}
          </p>
          <label className={labelClass}>
            Begrunnelse til kundene
            <textarea
              rows={2}
              required
              maxLength={1000}
              value={cancelNote}
              onChange={(e) => setCancelNote(e.target.value)}
              placeholder={
                mode === "WEATHER"
                  ? "F.eks. «For sterk vind i dag – book gjerne en ny dato.»"
                  : "F.eks. «Flyet er på verksted.»"
              }
              className={inputClass}
            />
            <span className="text-xs font-normal text-[#4f5a54]">
              Vises på kundenes bookingside, i e-posten til kundene og her i
              admin.
            </span>
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[#c55f3b] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#a94e2f] disabled:opacity-60"
            >
              {cancelSlot.isPending ? "Avlyser …" : "Avlys slot"}
            </button>
            <button
              type="button"
              className={secondaryButton}
              onClick={() => setMode(null)}
            >
              Avbryt
            </button>
          </div>
        </form>
      )}

      <div className="mt-3">
        <Notice notice={notice} onClose={clear} />
      </div>

      {inactiveBookings.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            className="text-sm font-semibold text-[#4f5a54] underline decoration-black/20 hover:decoration-black"
            aria-expanded={showInactive}
            onClick={() => setShowInactive((v) => !v)}
          >
            {showInactive ? "Skjul" : "Vis"} {inactiveBookings.length}{" "}
            avlyst(e)/mislykket(e) booking(er)
          </button>
          {showInactive && (
            <ul className="mt-3 flex flex-col gap-3">
              {inactiveBookings.map((b) => (
                <li key={b.id}>
                  <BookingItem booking={b} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}

/**
 * Who is flying on this slot, set apart from the slot's own details so it is
 * obvious at a glance whether (and by whom) the slot is booked.
 */
function BookedBy({
  bookings,
  slotIsOpen,
}: {
  bookings: AdminSlot["bookings"];
  slotIsOpen: boolean;
}) {
  if (bookings.length === 0) {
    return (
      <p className="mt-4 rounded-lg border border-dashed border-black/15 px-3 py-2.5 text-sm text-[#6f7d72]">
        {slotIsOpen ? "Ikke booket ennå." : "Ingen bookinger."}
      </p>
    );
  }
  const anyBooked = bookings.some(
    (b) => b.status === "CONFIRMED" || b.status === "COMPLETED",
  );
  return (
    <section
      className={`mt-4 rounded-lg border p-3 sm:p-4 ${
        anyBooked
          ? "border-emerald-300 bg-emerald-50"
          : "border-dashed border-amber-400 bg-amber-50"
      }`}
    >
      <h4
        className={`mb-2.5 text-xs font-bold tracking-wide uppercase ${
          anyBooked ? "text-emerald-900" : "text-amber-900"
        }`}
      >
        {anyBooked
          ? "Dette slot-et er booket av"
          : "Reservert – venter på betaling"}
      </h4>
      <ul className="flex flex-col gap-3">
        {bookings.map((b) => (
          <li key={b.id}>
            <BookingItem booking={b} />
          </li>
        ))}
      </ul>
    </section>
  );
}
