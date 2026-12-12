"use client";

import { useMemo, useState } from "react";

import { formatOsloDateTime } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import {
  type AdminBooking,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
  slotCounts,
} from "./shared";

const DAY_MS = 86_400_000;

export function MoveBookingForm({
  booking,
  isPending,
  onMove,
  onCancel,
}: {
  booking: AdminBooking;
  isPending: boolean;
  onMove: (targetSlotId: string, label: string) => void;
  onCancel: () => void;
}) {
  const [range] = useState(() => {
    const from = new Date();
    return { from, to: new Date(from.getTime() + 90 * DAY_MS) };
  });
  const slotsQuery = api.bookingAdmin.listSlots.useQuery(range);
  const [targetId, setTargetId] = useState("");

  const options = useMemo(() => {
    const now = new Date();
    return (slotsQuery.data ?? [])
      .filter((s) => s.status === "OPEN" && s.id !== booking.slotId)
      .map((s) => {
        const { free } = slotCounts(s, now);
        const aerobaticBlocked =
          booking.experienceType === "AEROBATIC" && !s.allowAerobatic;
        const notes = [
          `${free} ledig${free === 1 ? "" : "e"}`,
          s.bookingOpen ? null : "stengt for kunder",
          s.allowAerobatic ? null : "uten akrobatikk",
        ].filter(Boolean);
        const label = formatOsloDateTime(s.startsAt);
        return {
          id: s.id,
          label,
          text: `${label} – ${notes.join(", ")}`,
          disabled: free <= 0 || aerobaticBlocked,
        };
      });
  }, [slotsQuery.data, booking.slotId, booking.experienceType]);

  const selected = options.find((o) => o.id === targetId);

  return (
    <form
      className="flex flex-col gap-3 rounded-md border border-black/10 bg-[#f7f4ee] p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (selected) onMove(selected.id, selected.label);
      }}
    >
      <label className={labelClass}>
        Flytt til (åpne slots neste 90 dager)
        <select
          required
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          className={inputClass}
          disabled={slotsQuery.isLoading}
        >
          <option value="">
            {slotsQuery.isLoading
              ? "Laster …"
              : options.length
                ? "Velg tidspunkt"
                : "Ingen andre åpne slots"}
          </option>
          {options.map((o) => (
            <option key={o.id} value={o.id} disabled={o.disabled}>
              {o.text}
            </option>
          ))}
        </select>
      </label>
      {slotsQuery.error && (
        <p className="text-sm text-[#9c3f1f]">{slotsQuery.error.message}</p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending || !selected || selected.disabled}
          className={primaryButton}
        >
          {isPending ? "Flytter …" : "Flytt booking"}
        </button>
        <button type="button" className={secondaryButton} onClick={onCancel}>
          Avbryt
        </button>
      </div>
    </form>
  );
}
