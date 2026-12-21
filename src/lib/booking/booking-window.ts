import { BOOKING_CLOSES_DAY_BEFORE_AT } from "./config";
import { osloDateKey, osloToUtc } from "./oslo-time";

/** The Oslo date key ("YYYY-MM-DD") the given number of days later. */
export function shiftDateKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d! + days)).toISOString().slice(0, 10);
}

/** When booking closes for a slot: 20:00 Oslo time the day before. */
export function bookingClosesAt(slotStartsAt: Date): Date {
  return osloToUtc(
    shiftDateKey(osloDateKey(slotStartsAt), -1),
    BOOKING_CLOSES_DAY_BEFORE_AT,
  );
}

export function isWithinBookingWindow(
  slotStartsAt: Date,
  now: Date = new Date(),
): boolean {
  return now < bookingClosesAt(slotStartsAt);
}
