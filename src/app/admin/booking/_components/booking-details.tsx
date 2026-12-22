"use client";

import { useState } from "react";

import {
  CANCELLATION_REASON_LABELS,
  MAX_PASSENGER_WEIGHT_KG,
} from "@/lib/booking/config";
import { formatOsloDateTime } from "@/lib/booking/oslo-time";
import { api, type RouterOutputs } from "@/trpc/react";
import {
  inputClass,
  labelClass,
  Notice,
  optionalText,
  primaryButton,
  useInvalidateBookingAdmin,
  useNotice,
} from "./shared";

type BookingDetail = NonNullable<RouterOutputs["bookingAdmin"]["getBooking"]>;

export function BookingDetails({ bookingId }: { bookingId: string }) {
  const query = api.bookingAdmin.getBooking.useQuery({ id: bookingId });

  if (query.isLoading) {
    return <p className="text-sm text-[#6f7d72]">Laster detaljer …</p>;
  }
  if (query.error) {
    return <p className="text-sm text-[#9c3f1f]">{query.error.message}</p>;
  }
  if (!query.data) {
    return <p className="text-sm text-[#9c3f1f]">Fant ikke bookingen.</p>;
  }

  const b = query.data;
  return (
    <div className="grid gap-4 rounded-md border border-black/10 bg-[#f7f4ee] p-3 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
          <Row label="Referanse" value={b.reference} />
          <Row label="Tidspunkt" value={formatOsloDateTime(b.slot.startsAt)} />
          <Row label="Opprettet" value={formatOsloDateTime(b.createdAt)} />
          {b.confirmedAt && (
            <Row label="Bekreftet" value={formatOsloDateTime(b.confirmedAt)} />
          )}
          {b.completedAt && (
            <Row
              label="Gjennomført"
              value={formatOsloDateTime(b.completedAt)}
            />
          )}
          {b.cancelledAt && (
            <Row label="Avlyst" value={formatOsloDateTime(b.cancelledAt)} />
          )}
          {b.cancellationReason && (
            <Row
              label="Årsak"
              value={`${CANCELLATION_REASON_LABELS[b.cancellationReason]}${b.cancellationNote ? `: ${b.cancellationNote}` : ""}`}
            />
          )}
          {b.status === "PENDING_PAYMENT" && (
            <Row
              label="Holdes til"
              value={formatOsloDateTime(b.holdExpiresAt)}
            />
          )}
          <Row label="Vipps-status" value={b.paymentState ?? "–"} />
          {b.captureGuaranteedUntil && (
            <Row
              label="Reservasjon gyldig til"
              value={formatOsloDateTime(b.captureGuaranteedUntil)}
            />
          )}
          <Row
            label="Vilkår godtatt"
            value={formatOsloDateTime(b.termsAcceptedAt)}
          />
        </dl>
        {b.status === "CONFIRMED" &&
          b.captureGuaranteedUntil &&
          b.captureGuaranteedUntil < b.slot.startsAt && (
            <p className="rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-900">
              Vipps garanterer ikke reservasjonen helt frem til turen. Trekk så
              snart turen er gjennomført.
            </p>
          )}
        <EventLog events={b.events} />
      </div>
      <BookingEditForm booking={b} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-semibold">{label}</dt>
      <dd className="break-words">{value}</dd>
    </>
  );
}

function EventLog({ events }: { events: BookingDetail["events"] }) {
  return (
    <div>
      <h5 className="text-sm font-semibold">Hendelseslogg</h5>
      {events.length === 0 ? (
        <p className="text-sm text-[#6f7d72]">Ingen hendelser.</p>
      ) : (
        <ol className="mt-2 flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
          {events.map((e) => (
            <li
              key={e.id}
              className="rounded-md border border-black/5 bg-white px-3 py-2 text-sm"
            >
              <p className="text-xs text-[#6f7d72]">
                {formatOsloDateTime(e.createdAt)} · {e.type}
                {e.actor ? ` · ${e.actor}` : ""}
              </p>
              <p className="whitespace-pre-line">{e.message}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function BookingEditForm({ booking }: { booking: BookingDetail }) {
  const invalidate = useInvalidateBookingAdmin();
  const { notice, ok, fail, clear } = useNotice();
  const [contactName, setContactName] = useState(booking.contactName);
  const [email, setEmail] = useState(booking.email);
  const [phone, setPhone] = useState(booking.phone);
  const [passengerName, setPassengerName] = useState(booking.passengerName);
  const [weight, setWeight] = useState(booking.passengerWeightKg);
  const [comment, setComment] = useState(booking.comment ?? "");
  const [internalNote, setInternalNote] = useState(booking.internalNote ?? "");

  const update = api.bookingAdmin.updateBooking.useMutation({
    onSuccess: async () => {
      ok("Opplysningene er lagret.");
      await invalidate();
    },
    onError: fail,
  });

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        clear();
        update.mutate({
          id: booking.id,
          contactName,
          email,
          phone,
          passengerName,
          passengerWeightKg: weight,
          comment: optionalText(comment),
          internalNote: optionalText(internalNote),
        });
      }}
    >
      <h5 className="text-sm font-semibold">Rediger opplysninger</h5>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Kontaktperson
          <input
            required
            maxLength={120}
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Telefon
          <input
            type="tel"
            required
            minLength={8}
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          E-post
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Passasjer
          <input
            required
            maxLength={120}
            value={passengerName}
            onChange={(e) => setPassengerName(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Vekt (kg)
          <input
            type="number"
            required
            min={20}
            max={MAX_PASSENGER_WEIGHT_KG}
            value={weight}
            onChange={(e) => setWeight(e.target.valueAsNumber || 0)}
            className={inputClass}
          />
        </label>
      </div>
      <label className={labelClass}>
        Kommentar fra kunden
        <textarea
          rows={2}
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        Intern merknad
        <textarea
          rows={2}
          maxLength={2000}
          value={internalNote}
          onChange={(e) => setInternalNote(e.target.value)}
          className={inputClass}
        />
      </label>
      <p className="text-xs text-[#6f7d72]">
        Kunden og ASL varsles ikke automatisk. Har ASL fått passasjerlisten, kan
        du sende ny oversikt med knappen ved datoen.
      </p>
      <Notice notice={notice} onClose={clear} />
      <button
        type="submit"
        disabled={update.isPending}
        className={`${primaryButton} w-fit`}
      >
        {update.isPending ? "Lagrer …" : "Lagre"}
      </button>
    </form>
  );
}
