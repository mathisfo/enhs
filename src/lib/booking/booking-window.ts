import { BOOKING_CLOSES_DAY_BEFORE_AT, canCustomerCancel } from "./config";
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

/**
 * What the customer may still do with a confirmed booking:
 * - "free": change, move or cancel; a cancellation releases the money.
 * - "lateCancelOnly": within 48 hours, only cancel, and the money is kept.
 * - "locked": from 20:00 the day before the ASL has the list; nothing.
 */
export type CustomerChangeWindow = "free" | "lateCancelOnly" | "locked";

export function customerChangeWindow(
  slotStartsAt: Date,
  now: Date = new Date(),
): CustomerChangeWindow {
  if (canCustomerCancel(slotStartsAt, now)) return "free";
  if (now < bookingClosesAt(slotStartsAt)) return "lateCancelOnly";
  return "locked";
}
