"use client";

import {
  formatDayKey,
  monthGrid,
  monthLabel,
  WEEKDAYS,
  type MonthKey,
} from "./calendar";

export type DaySummary = {
  /** Number of slots that can be booked right now. */
  bookableSlots: number;
  /** Free seats across bookable slots. */
  freeSeats: number;
  /** Every slot that day is full. */
  full: boolean;
};

export function BookingCalendar({
  month,
  days,
  todayKey,
  selectedDate,
  canGoPrev,
  loading,
  onPrev,
  onNext,
  onSelectDate,
}: {
  month: MonthKey;
  days: Map<string, DaySummary>;
  todayKey: string;
  selectedDate: string | null;
  canGoPrev: boolean;
  loading: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectDate: (dayKey: string) => void;
}) {
  const cells = monthGrid(month);
  const label = monthLabel(month);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canGoPrev}
          aria-label="Forrige måned"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#13251f]/20 text-lg transition hover:border-[#13251f]/50 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <h2 className="text-xl font-semibold sm:text-2xl" aria-live="polite">
          {label}
        </h2>
        <button
          type="button"
          onClick={onNext}
          aria-label="Neste måned"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#13251f]/20 text-lg transition hover:border-[#13251f]/50"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <div
        role="group"
        aria-label={`Kalender for ${label}`}
        aria-busy={loading}
        className={`mt-6 transition-opacity ${loading ? "opacity-50" : ""}`}
      >
        <div aria-hidden="true" className="grid grid-cols-7 gap-1 sm:gap-2">
          {WEEKDAYS.map((day) => (
            <div
              key={day.short}
              title={day.long}
              className="pb-2 text-center text-xs font-semibold tracking-wide text-[#6f7d72] uppercase"
            >
              {day.short}
            </div>
          ))}
        </div>
        {Array.from({ length: cells.length / 7 }, (_, week) => (
          <div
            key={week}
            className="mt-1 grid grid-cols-7 gap-1 sm:mt-2 sm:gap-2"
          >
            {cells.slice(week * 7, week * 7 + 7).map((dayKey, index) => {
              if (!dayKey) {
                return <div key={`pad-${index}`} aria-hidden="true" />;
              }
              const summary = days.get(dayKey);
              const isPast = dayKey < todayKey;
              const isSelected = dayKey === selectedDate;
              const isToday = dayKey === todayKey;
              // Only days that can be booked are clickable. Others (today,
              // tomorrow, full or not open) are just shown greyed out.
              const bookable =
                !isPast && !!summary && summary.bookableSlots > 0;
              const dayNumber = Number(dayKey.slice(8));
              const status = !summary
                ? ""
                : summary.freeSeats === 1
                  ? "1 ledig"
                  : `${summary.freeSeats} ledige`;

              const base =
                "flex aspect-square min-h-11 flex-col items-center justify-center rounded-md text-sm transition sm:aspect-[4/3]";
              const tone = !bookable
                ? "text-[#19201d]/35"
                : isSelected
                  ? "bg-[#13251f] text-white shadow-sm"
                  : "bg-[#13251f]/10 font-semibold text-[#13251f] hover:bg-[#13251f]/20";

              return (
                <div key={dayKey}>
                  {bookable ? (
                    <button
                      type="button"
                      onClick={() => onSelectDate(dayKey)}
                      aria-pressed={isSelected}
                      aria-label={`${formatDayKey(dayKey)}: ${status}`}
                      className={`${base} w-full ${tone} ${
                        isToday ? "ring-2 ring-[#c55f3b]/60" : ""
                      }`}
                    >
                      <span className="text-base leading-none sm:text-lg">
                        {dayNumber}
                      </span>
                      <span
                        className={`mt-1 text-[10px] leading-none font-medium sm:text-xs ${
                          isSelected ? "" : "text-[#13251f]/75"
                        }`}
                      >
                        {status}
                      </span>
                    </button>
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`${base} ${tone} ${
                        isToday ? "ring-2 ring-[#c55f3b]/40" : ""
                      }`}
                    >
                      <span className="text-base leading-none sm:text-lg">
                        {dayNumber}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
