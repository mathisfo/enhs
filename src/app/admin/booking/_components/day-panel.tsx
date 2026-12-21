"use client";

import { formatOsloDate, osloToUtc } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import {
  addDays,
  cardClass,
  Notice,
  osloDayRange,
  secondaryButton,
  useNotice,
} from "./shared";
import { SlotCard } from "./slot-card";

export function DayPanel({ day }: { day: string }) {
  const slotsQuery = api.bookingAdmin.listSlots.useQuery(
    osloDayRange(day, addDays(day, 1)),
  );
  const slots = slotsQuery.data ?? [];
  const { notice, ok, fail, clear } = useNotice();
  const sendOverview = api.bookingAdmin.sendPilotDayOverview.useMutation({
    onSuccess: (r) => ok(`Oversikt sendt til ${r.sentTo}.`),
    onError: fail,
  });
  // The ASL only needs to know who comes when, so only booked days qualify.
  const anyBooked = slots.some((slot) =>
    slot.bookings.some(
      (b) => b.status === "CONFIRMED" || b.status === "COMPLETED",
    ),
  );

  return (
    <section
      aria-labelledby="day-panel-heading"
      className="flex flex-col gap-4"
    >
      <div className={`${cardClass} px-4 py-3 sm:px-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="day-panel-heading"
              className="text-xl font-semibold capitalize"
            >
              {formatOsloDate(osloToUtc(day, "12:00"))}
            </h2>
            <p className="text-sm text-[#4f5a54]">
              {slotsQuery.isLoading
                ? "Laster …"
                : `${slots.length} slot${slots.length === 1 ? "" : "s"}`}
            </p>
          </div>
          {anyBooked && (
            <button
              type="button"
              className={secondaryButton}
              disabled={sendOverview.isPending}
              onClick={() => {
                clear();
                sendOverview.mutate({ date: day });
              }}
            >
              {sendOverview.isPending ? "Sender …" : "Send oversikt til ASL"}
            </button>
          )}
        </div>
        {notice && (
          <div className="mt-3">
            <Notice notice={notice} onClose={clear} />
          </div>
        )}
      </div>

      {slotsQuery.error && (
        <p className="rounded-md bg-[#c55f3b]/10 px-4 py-2.5 text-sm text-[#9c3f1f]">
          {slotsQuery.error.message}
        </p>
      )}

      {!slotsQuery.isLoading && slots.length === 0 && (
        <p className="text-sm text-[#6f7d72]">
          Ingen slots denne dagen. Bruk «Frigi nye slots» for å legge til.
        </p>
      )}

      {slots.map((slot) => (
        <SlotCard key={slot.id} slot={slot} onRemoved={ok} />
      ))}
    </section>
  );
}
