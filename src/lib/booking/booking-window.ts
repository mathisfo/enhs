import {
  BOOKING_CLOSES_DAY_BEFORE_AT,
  canCustomerCancel,
  GIFT_CARD_VALID_YEARS,
} from "./config";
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

/**
 * The last day (Oslo date key) a gift card paid at `paidAt` can be used: the
 * same date a year later, or the last day of that month (29 February).
 */
export function giftCardValidUntilKey(paidAt: Date): string {
  const [y, m, d] = osloDateKey(paidAt).split("-").map(Number);
  const year = y! + GIFT_CARD_VALID_YEARS;
  const lastDayOfMonth = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return new Date(Date.UTC(year, m! - 1, Math.min(d!, lastDayOfMonth)))
    .toISOString()
    .slice(0, 10);
}

/** Noon Oslo time on the gift card's last valid day, for display. */
export function giftCardValidUntil(paidAt: Date): Date {
  return osloToUtc(giftCardValidUntilKey(paidAt), "12:00");
}

/** True from midnight after the last valid day. */
export function isGiftCardExpired(paidAt: Date, now: Date = new Date()) {
  return (
    now >= osloToUtc(shiftDateKey(giftCardValidUntilKey(paidAt), 1), "00:00")
  );
}
