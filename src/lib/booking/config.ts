/**
 * Shared booking rules and display helpers. Safe to import from both client
 * and server code (no server-only dependencies).
 */

export const BOOKING_TIME_ZONE = "Europe/Oslo";

/**
 * Customers may change, move or cancel a booking themselves up to this many
 * hours before start; a cancellation then releases the reserved amount. Later
 * they can only cancel, without refund, until booking closes the day before.
 */
export const CUSTOMER_CANCELLATION_LIMIT_HOURS = 48;

/**
 * The first day customers can book is this many days ahead (Oslo dates):
 * today and tomorrow can't be booked, so the passenger list the duty pilot
 * (ASL) gets the evening before is final.
 */
export const BOOKING_MIN_DAYS_AHEAD = 2;

/**
 * A customer's booking locks at this Oslo time the day before the flight,
 * when the ASL gets tomorrow's passenger list.
 */
export const BOOKING_LOCKS_DAY_BEFORE_AT = "20:00";

/**
 * How long an unpaid booking reserves its seat. Vipps payments expire after
 * 10 minutes, so this leaves margin for a late authorization.
 */
export const PAYMENT_HOLD_MINUTES = 15;

export const MAX_PASSENGER_WEIGHT_KG = 105;

/** Gift cards without a date are valid this many years from purchase. */
export const GIFT_CARD_VALID_YEARS = 1;

export const EXPERIENCE_TYPES = ["STANDARD", "AEROBATIC"] as const;
export type ExperienceTypeKey = (typeof EXPERIENCE_TYPES)[number];

export const EXPERIENCES: Record<
  ExperienceTypeKey,
  { label: string; priceOre: number; description: string }
> = {
  STANDARD: {
    label: "Standard opplevelsestur",
    priceOre: 200_000,
    description:
      "Ca. 20 minutter i luften over Hokksund sammen med en erfaren instruktør.",
  },
  AEROBATIC: {
    label: "Opplevelsestur med akrobatikk",
    priceOre: 400_000,
    description:
      "Som standardturen, men med akrobatiske øvelser som loop, roll eller stall turn.",
  },
};

export const BOOKING_STATUS_LABELS = {
  PENDING_PAYMENT: "Venter på betaling",
  CONFIRMED: "Bekreftet",
  COMPLETED: "Gjennomført",
  CANCELLED: "Avlyst",
  PAYMENT_FAILED: "Betaling ikke fullført",
} as const;

export const SLOT_STATUS_LABELS = {
  OPEN: "Åpen",
  COMPLETED: "Gjennomført",
  CANCELLED: "Avlyst",
} as const;

export const CANCELLATION_REASON_LABELS = {
  CUSTOMER: "Avbestilt av kunde",
  WEATHER: "Avlyst pga. vær",
  ADMIN: "Avlyst av klubben",
  OVERBOOKED: "Slot ble fullbooket før betaling",
} as const;

export function formatNok(ore: number): string {
  return new Intl.NumberFormat("nb-NO", {
    style: "currency",
    currency: "NOK",
    maximumFractionDigits: ore % 100 === 0 ? 0 : 2,
  }).format(ore / 100);
}

export function canCustomerCancel(
  slotStartsAt: Date,
  now: Date = new Date(),
): boolean {
  return (
    slotStartsAt.getTime() - now.getTime() >
    CUSTOMER_CANCELLATION_LIMIT_HOURS * 60 * 60 * 1000
  );
}
