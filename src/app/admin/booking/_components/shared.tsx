"use client";

import { useCallback, useState, type ReactNode } from "react";

import {
  BOOKING_STATUS_LABELS,
  SLOT_STATUS_LABELS,
} from "@/lib/booking/config";
import { osloToUtc } from "@/lib/booking/oslo-time";
import { api, type RouterOutputs } from "@/trpc/react";

export type AdminSlot = RouterOutputs["bookingAdmin"]["listSlots"][number];
export type AdminBooking = AdminSlot["bookings"][number];
export type AdminBookingWithSlot =
  RouterOutputs["bookingAdmin"]["listBookings"][number];
export type BookingStatus = AdminBooking["status"];

export const inputClass =
  "rounded-md border border-black/15 bg-white px-3 py-2 font-normal outline-none focus:border-[#13251f] disabled:opacity-60";
export const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";
export const primaryButton =
  "rounded-full bg-[#13251f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#273a33] disabled:opacity-60";
export const secondaryButton =
  "rounded-full border border-[#13251f]/20 px-3.5 py-1.5 text-sm font-semibold transition hover:border-[#13251f]/50 disabled:opacity-60";
export const dangerButton =
  "rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#9c3f1f] transition hover:bg-[#c55f3b]/10 disabled:opacity-60";
export const cardClass = "rounded-lg border border-black/10 bg-white/70";

// ---------------------------------------------------------------------------
// Date helpers (pure calendar arithmetic on "YYYY-MM-DD" keys)
// ---------------------------------------------------------------------------

function parseKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return { y: y!, m: m!, d: d! };
}

export function toDateKey(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function addDays(key: string, days: number) {
  const { y, m, d } = parseKey(key);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return toDateKey(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
  );
}

/** Monday = 0 … Sunday = 6. */
export function weekdayIndex(key: string) {
  const { y, m, d } = parseKey(key);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** UTC range covering whole Oslo days [fromKey, toKeyExclusive). */
export function osloDayRange(fromKey: string, toKeyExclusive: string) {
  return {
    from: osloToUtc(fromKey, "00:00"),
    to: osloToUtc(toKeyExclusive, "00:00"),
  };
}

export function timeToMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h! * 60 + m!;
}

export function minutesToTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

// ---------------------------------------------------------------------------
// Booking helpers
// ---------------------------------------------------------------------------

export function isPendingHold(
  b: Pick<AdminBooking, "status" | "holdExpiresAt">,
  now = new Date(),
) {
  return b.status === "PENDING_PAYMENT" && b.holdExpiresAt > now;
}

export function slotCounts(slot: AdminSlot, now = new Date()) {
  const booked = slot.bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "COMPLETED",
  ).length;
  const pending = slot.bookings.filter((b) => isPendingHold(b, now)).length;
  return {
    booked,
    pending,
    free: Math.max(0, slot.capacity - booked - pending),
  };
}

export type SlotState =
  | "open"
  | "full"
  | "held"
  | "closed"
  | "cancelled"
  | "completed";

export function slotState(slot: AdminSlot, now = new Date()): SlotState {
  if (slot.status === "CANCELLED") return "cancelled";
  if (slot.status === "COMPLETED") return "completed";
  const { free, booked } = slotCounts(slot, now);
  // Full only because someone is still paying: not booked yet.
  if (free <= 0) return booked > 0 ? "full" : "held";
  if (!slot.bookingOpen) return "closed";
  return "open";
}

export const SLOT_STATE_STYLES: Record<
  SlotState,
  { label: string; className: string }
> = {
  open: {
    label: "Ledig",
    className: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  full: {
    label: "Booket",
    className: "bg-[#13251f] text-white border-[#13251f]",
  },
  held: {
    label: "Venter på betaling",
    className: "bg-amber-50 text-amber-900 border-amber-400 border-dashed",
  },
  closed: {
    label: "Stengt for booking",
    className: "bg-amber-100 text-amber-900 border-amber-300",
  },
  cancelled: {
    label: SLOT_STATUS_LABELS.CANCELLED,
    className: "bg-black/5 text-[#6f7d72] border-black/10 line-through",
  },
  completed: {
    label: SLOT_STATUS_LABELS.COMPLETED,
    className: "bg-sky-100 text-sky-900 border-sky-300",
  },
};

const BOOKING_STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-emerald-100 text-emerald-900",
  COMPLETED: "bg-sky-100 text-sky-900",
  CANCELLED: "bg-black/5 text-[#4f5a54]",
  PAYMENT_FAILED: "bg-[#c55f3b]/15 text-[#9c3f1f]",
};

export function BookingStatusBadge({
  booking,
}: {
  booking: Pick<AdminBooking, "status" | "holdExpiresAt">;
}) {
  const expired =
    booking.status === "PENDING_PAYMENT" && !isPendingHold(booking);
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${BOOKING_STATUS_STYLES[booking.status]}`}
    >
      {BOOKING_STATUS_LABELS[booking.status]}
      {expired ? " (utløpt)" : ""}
    </span>
  );
}

export function SlotStateBadge({ state }: { state: SlotState }) {
  const style = SLOT_STATE_STYLES[state];
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.className}`}
    >
      {style.label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------

type TrpcLikeError = {
  message: string;
  data?: {
    zodError?: {
      formErrors: string[];
      fieldErrors: Record<string, string[] | undefined>;
    } | null;
  } | null;
};

/** Prefers readable zod validation messages over the raw JSON message. */
export function errorText(error: TrpcLikeError) {
  const zod = error.data?.zodError;
  if (zod) {
    const messages = [
      ...zod.formErrors,
      ...Object.values(zod.fieldErrors).flatMap((m) => m ?? []),
    ];
    if (messages.length) return messages.join(" ");
  }
  return error.message;
}

export type NoticeState = { kind: "ok" | "error"; text: string } | null;

export function useNotice() {
  const [notice, setNotice] = useState<NoticeState>(null);
  const ok = useCallback((text: string) => setNotice({ kind: "ok", text }), []);
  const fail = useCallback(
    (error: TrpcLikeError) =>
      setNotice({ kind: "error", text: errorText(error) }),
    [],
  );
  const clear = useCallback(() => setNotice(null), []);
  return { notice, ok, fail, clear };
}

export function Notice({
  notice,
  onClose,
}: {
  notice: NoticeState;
  onClose?: () => void;
}) {
  if (!notice) return null;
  return (
    <div
      role={notice.kind === "error" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-md px-4 py-2.5 text-sm ${
        notice.kind === "error"
          ? "bg-[#c55f3b]/10 text-[#9c3f1f]"
          : "bg-emerald-100 text-emerald-900"
      }`}
    >
      <span className="whitespace-pre-line">{notice.text}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Lukk melding"
          className="shrink-0 font-semibold opacity-70 hover:opacity-100"
        >
          ×
        </button>
      )}
    </div>
  );
}

export function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-md bg-[#c55f3b]/10 px-4 py-2.5 text-sm text-[#9c3f1f]"
    >
      {children}
    </p>
  );
}

export function useInvalidateBookingAdmin() {
  const utils = api.useUtils();
  return useCallback(() => utils.bookingAdmin.invalidate(), [utils]);
}

/** Text or null, so empty inputs clear optional fields. */
export function optionalText(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}
