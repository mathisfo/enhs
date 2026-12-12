import { BOOKING_TIME_ZONE } from "./config";

/**
 * Time helpers pinned to Europe/Oslo so rendering and slot creation behave the
 * same regardless of the server's or browser's local time zone.
 */

const partsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: BOOKING_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function osloParts(date: Date) {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function offsetMs(date: Date): number {
  const p = osloParts(date);
  const asUtc = Date.UTC(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
  );
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Converts an Oslo wall-clock date ("YYYY-MM-DD") and time ("HH:MM") to UTC. */
export function osloToUtc(date: string, time: string): Date {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(time);
  if (!dateMatch || !timeMatch) {
    throw new Error(`Ugyldig dato/tid: ${date} ${time}`);
  }
  const naiveUtc = Date.UTC(
    Number(dateMatch[1]),
    Number(dateMatch[2]) - 1,
    Number(dateMatch[3]),
    Number(timeMatch[1]),
    Number(timeMatch[2]),
  );
  // Two passes handle the DST transition hours correctly.
  let guess = naiveUtc - offsetMs(new Date(naiveUtc));
  guess = naiveUtc - offsetMs(new Date(guess));
  return new Date(guess);
}

/** Oslo calendar date key, "YYYY-MM-DD". */
export function osloDateKey(date: Date): string {
  const p = osloParts(date);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Oslo wall-clock time, "HH:MM". */
export function osloTimeKey(date: Date): string {
  const p = osloParts(date);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

const dateTimeFormatter = new Intl.DateTimeFormat("nb-NO", {
  timeZone: BOOKING_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("nb-NO", {
  timeZone: BOOKING_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatOsloDateTime(date: Date): string {
  return dateTimeFormatter.format(date);
}

export function formatOsloDate(date: Date): string {
  return dateFormatter.format(date);
}

export function formatOsloTime(date: Date): string {
  return osloTimeKey(date);
}
