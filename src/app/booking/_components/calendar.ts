import { osloDateKey } from "@/lib/booking/oslo-time";

/** A calendar month; `month` is 1–12. Pure calendar math, no time zones. */
export type MonthKey = { year: number; month: number };

const pad = (n: number) => String(n).padStart(2, "0");

export function currentOsloMonth(now: Date = new Date()): MonthKey {
  const [year, month] = osloDateKey(now).split("-").map(Number);
  return { year: year!, month: month! };
}

export function addMonths({ year, month }: MonthKey, delta: number): MonthKey {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function compareMonths(a: MonthKey, b: MonthKey): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

export function firstDayKey({ year, month }: MonthKey): string {
  return `${year}-${pad(month)}-01`;
}

/** Day keys ("YYYY-MM-DD") laid out in Monday–Sunday weeks; null = padding. */
export function monthGrid({ year, month }: MonthKey): (string | null)[] {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leading = (firstWeekday + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(`${year}-${pad(month)}-${pad(day)}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const monthFormatter = new Intl.DateTimeFormat("nb-NO", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

export function monthLabel({ year, month }: MonthKey): string {
  const label = monthFormatter.format(new Date(Date.UTC(year, month - 1, 1)));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const dayFormatter = new Intl.DateTimeFormat("nb-NO", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** Formats a day key like "lørdag 13. juni" without touching local time. */
export function formatDayKey(dayKey: string): string {
  const [year, month, day] = dayKey.split("-").map(Number);
  return dayFormatter.format(new Date(Date.UTC(year!, month! - 1, day)));
}

export const WEEKDAYS = [
  { short: "Man", long: "Mandag" },
  { short: "Tir", long: "Tirsdag" },
  { short: "Ons", long: "Onsdag" },
  { short: "Tor", long: "Torsdag" },
  { short: "Fre", long: "Fredag" },
  { short: "Lør", long: "Lørdag" },
  { short: "Søn", long: "Søndag" },
];
