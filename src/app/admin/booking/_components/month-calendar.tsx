"use client";

import { useMemo, useState } from "react";

import { osloDateKey, osloTimeKey } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import {
  type AdminSlot,
  addDays,
  cardClass,
  osloDayRange,
  SLOT_STATE_STYLES,
  secondaryButton,
  slotCounts,
  slotState,
  toDateKey,
  weekdayIndex,
} from "./shared";

const WEEKDAYS = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];

const monthFormatter = new Intl.DateTimeFormat("nb-NO", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dayLabelFormatter = new Intl.DateTimeFormat("nb-NO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function monthOf(key: string) {
  const [y, m] = key.split("-").map(Number);
  return { y: y!, m: m! };
}

function shiftMonth(month: { y: number; m: number }, delta: number) {
  const index = month.y * 12 + (month.m - 1) + delta;
  return { y: Math.floor(index / 12), m: (index % 12) + 1 };
}

export function MonthCalendar({
  selectedDay,
  onSelectDay,
}: {
  selectedDay: string;
  onSelectDay: (day: string) => void;
}) {
  const todayKey = osloDateKey(new Date());
  const [month, setMonth] = useState(() => monthOf(selectedDay));

  const { days, range } = useMemo(() => {
    const firstKey = toDateKey(month.y, month.m, 1);
    const daysInMonth = new Date(Date.UTC(month.y, month.m, 0)).getUTCDate();
    const offset = weekdayIndex(firstKey);
    const cells = Math.ceil((offset + daysInMonth) / 7) * 7;
    const gridStart = addDays(firstKey, -offset);
    const list = Array.from({ length: cells }, (_, i) => addDays(gridStart, i));
    return {
      days: list,
      range: osloDayRange(gridStart, addDays(gridStart, cells)),
    };
  }, [month]);

  const slotsQuery = api.bookingAdmin.listSlots.useQuery(range);

  const slotsByDay = useMemo(() => {
    const map = new Map<string, AdminSlot[]>();
    for (const slot of slotsQuery.data ?? []) {
      const key = osloDateKey(slot.startsAt);
      const list = map.get(key) ?? [];
      list.push(slot);
      map.set(key, list);
    }
    return map;
  }, [slotsQuery.data]);
  const slotsWithRoomForMore = (slotsQuery.data ?? []).some(
    (slot) => slot.capacity > 1,
  );

  const monthPrefix = toDateKey(month.y, month.m, 1).slice(0, 7);
  const now = new Date();

  return (
    <section className={`${cardClass} p-4 sm:p-6`} aria-label="Kalender">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold capitalize">
          {monthFormatter.format(new Date(Date.UTC(month.y, month.m - 1, 1)))}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => setMonth((m) => shiftMonth(m, -1))}
            aria-label="Forrige måned"
          >
            ←
          </button>
          <button
            type="button"
            className={secondaryButton}
            onClick={() => {
              setMonth(monthOf(todayKey));
              onSelectDay(todayKey);
            }}
          >
            I dag
          </button>
          <button
            type="button"
            className={secondaryButton}
            onClick={() => setMonth((m) => shiftMonth(m, 1))}
            aria-label="Neste måned"
          >
            →
          </button>
        </div>
      </div>

      {slotsQuery.error && (
        <p className="mt-3 text-sm text-[#9c3f1f]">
          {slotsQuery.error.message}
        </p>
      )}

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#6f7d72]">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const slots = slotsByDay.get(day) ?? [];
          const inMonth = day.startsWith(monthPrefix);
          const isSelected = day === selectedDay;
          const isToday = day === todayKey;
          const [y, m, d] = day.split("-").map(Number);
          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay(day)}
              aria-pressed={isSelected}
              aria-label={`${dayLabelFormatter.format(new Date(Date.UTC(y!, m! - 1, d)))}, ${slots.length} slot${slots.length === 1 ? "" : "s"}`}
              className={`flex min-h-20 flex-col gap-1 rounded-md border p-1 text-left align-top transition sm:min-h-24 ${
                isSelected
                  ? "border-[#13251f] bg-white ring-1 ring-[#13251f]"
                  : "border-black/10 bg-white/60 hover:border-[#13251f]/40"
              } ${inMonth ? "" : "opacity-45"}`}
            >
              <span
                className={`text-xs font-semibold ${
                  isToday
                    ? "rounded-full bg-[#c55f3b] px-1.5 text-white"
                    : "text-[#4f5a54]"
                }`}
              >
                {d}
              </span>
              <span className="flex flex-col gap-0.5">
                {slots.map((slot) => {
                  const counts = slotCounts(slot, now);
                  const state = slotState(slot, now);
                  return (
                    <span
                      key={slot.id}
                      title={SLOT_STATE_STYLES[state].label}
                      className={`truncate rounded border px-1 text-[10px] leading-4 font-semibold sm:text-[11px] ${SLOT_STATE_STYLES[state].className}`}
                    >
                      {osloTimeKey(slot.startsAt)}
                      {/* One seat per slot is the norm: the colour says it all. */}
                      {slot.capacity > 1 && (
                        <span className="font-normal">
                          {" "}
                          {counts.booked}/{slot.capacity}
                          {counts.pending ? ` +${counts.pending}` : ""}
                        </span>
                      )}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-2 text-xs" aria-label="Forklaring">
        {Object.entries(SLOT_STATE_STYLES)
          .filter(([key]) => key !== "cancelled")
          .map(([key, style]) => (
            <li
              key={key}
              className={`rounded border px-1.5 py-0.5 font-semibold ${style.className}`}
            >
              {style.label}
            </li>
          ))}
        {slotsWithRoomForMore && (
          <li className="px-1.5 py-0.5 text-[#6f7d72]">
            «2/4 +1» = 2 bekreftet av 4 plasser, 1 venter på betaling
          </li>
        )}
      </ul>
    </section>
  );
}
