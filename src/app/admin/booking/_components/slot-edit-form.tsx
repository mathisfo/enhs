"use client";

import { useState } from "react";

import { osloDateKey, osloTimeKey } from "@/lib/booking/oslo-time";
import { PilotFields } from "./pilot-fields";
import {
  type AdminSlot,
  inputClass,
  labelClass,
  optionalText,
  primaryButton,
  secondaryButton,
} from "./shared";

export type SlotEditData = {
  date: string;
  time: string;
  durationMinutes: number;
  capacity: number;
  allowAerobatic: boolean;
  bookingOpen: boolean;
  dutyPilotName: string | null;
  dutyPilotEmail: string;
  publicNote: string | null;
  internalNote: string | null;
};

export function SlotEditForm({
  slot,
  isPending,
  onSubmit,
  onCancel,
}: {
  slot: AdminSlot;
  isPending: boolean;
  onSubmit: (data: SlotEditData) => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState(osloDateKey(slot.startsAt));
  const [time, setTime] = useState(osloTimeKey(slot.startsAt));
  const [durationMinutes, setDurationMinutes] = useState(slot.durationMinutes);
  const [capacity, setCapacity] = useState(slot.capacity);
  const [allowAerobatic, setAllowAerobatic] = useState(slot.allowAerobatic);
  const [bookingOpen, setBookingOpen] = useState(slot.bookingOpen);
  const [pilotName, setPilotName] = useState(slot.dutyPilotName ?? "");
  const [pilotEmail, setPilotEmail] = useState(slot.dutyPilotEmail);
  const [publicNote, setPublicNote] = useState(slot.publicNote ?? "");
  const [internalNote, setInternalNote] = useState(slot.internalNote ?? "");

  const hasBookings = slot.bookings.some(
    (b) =>
      b.status === "CONFIRMED" ||
      b.status === "COMPLETED" ||
      b.status === "PENDING_PAYMENT",
  );

  return (
    <form
      className="mt-4 flex flex-col gap-4 rounded-md border border-black/10 bg-white p-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          date,
          time,
          durationMinutes,
          capacity,
          allowAerobatic,
          bookingOpen,
          dutyPilotName: optionalText(pilotName),
          dutyPilotEmail: pilotEmail.trim(),
          publicNote: optionalText(publicNote),
          internalNote: optionalText(internalNote),
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-4">
        <label className={labelClass}>
          Dato
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Klokkeslett
          <input
            type="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Varighet (min)
          <input
            type="number"
            required
            min={5}
            max={480}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.valueAsNumber || 0)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Kapasitet
          <input
            type="number"
            required
            min={1}
            max={50}
            value={capacity}
            onChange={(e) => setCapacity(e.target.valueAsNumber || 0)}
            className={inputClass}
          />
        </label>
      </div>
      {hasBookings && (
        <p className="text-xs text-[#6f7d72]">
          Dato/klokkeslett kan ikke endres når slot har bookinger – flytt
          bookingene først.
        </p>
      )}

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={allowAerobatic}
            onChange={(e) => setAllowAerobatic(e.target.checked)}
            className="h-4 w-4"
          />
          Tillat akrobatikk
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={bookingOpen}
            onChange={(e) => setBookingOpen(e.target.checked)}
            className="h-4 w-4"
          />
          Åpen for booking
        </label>
      </div>

      <PilotFields
        idPrefix={`edit-${slot.id}`}
        name={pilotName}
        email={pilotEmail}
        onNameChange={setPilotName}
        onEmailChange={setPilotEmail}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Offentlig merknad (vises for kunder)
          <textarea
            rows={2}
            maxLength={1000}
            value={publicNote}
            onChange={(e) => setPublicNote(e.target.value)}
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
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={isPending} className={primaryButton}>
          {isPending ? "Lagrer …" : "Lagre endringer"}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Avbryt
        </button>
      </div>
    </form>
  );
}
