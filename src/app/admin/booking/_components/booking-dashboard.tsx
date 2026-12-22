"use client";

import { useState } from "react";

import { osloDateKey } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import { AttentionPanel } from "./attention-panel";
import { BookingsTable } from "./bookings-table";
import { CreateSlotsForm } from "./create-slots-form";
import { DayPanel } from "./day-panel";
import { GiftCardsPanel } from "./gift-cards-panel";
import { MonthCalendar } from "./month-calendar";

type View = "calendar" | "bookings" | "giftCards";

const VIEWS: { key: View; label: string }[] = [
  { key: "calendar", label: "Kalender og slots" },
  { key: "bookings", label: "Alle bookinger" },
  { key: "giftCards", label: "Gavekort" },
];

export function BookingDashboard() {
  const status = api.bookingAdmin.status.useQuery();
  const [view, setView] = useState<View>("calendar");
  const [selectedDay, setSelectedDay] = useState(() => osloDateKey(new Date()));

  return (
    <div className="flex flex-col gap-8">
      {status.data && !status.data.vippsConfigured && (
        <p
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-100 px-5 py-3 text-sm font-semibold text-amber-900"
        >
          Vipps er ikke konfigurert – betalinger simuleres (kun utvikling)
        </p>
      )}

      <AttentionPanel />

      <div
        role="tablist"
        aria-label="Visning"
        className="flex gap-2 border-b border-black/10"
      >
        {VIEWS.map((v) => (
          <button
            key={v.key}
            type="button"
            role="tab"
            id={`tab-${v.key}`}
            aria-selected={view === v.key}
            aria-controls={`panel-${v.key}`}
            onClick={() => setView(v.key)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              view === v.key
                ? "border-[#13251f] text-[#19201d]"
                : "border-transparent text-[#6f7d72] hover:text-[#19201d]"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {view === "calendar" ? (
        <div
          role="tabpanel"
          id="panel-calendar"
          aria-labelledby="tab-calendar"
          className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
        >
          <div className="flex flex-col gap-8">
            <MonthCalendar
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
            />
            <CreateSlotsForm selectedDay={selectedDay} />
          </div>
          <DayPanel day={selectedDay} />
        </div>
      ) : view === "bookings" ? (
        <div role="tabpanel" id="panel-bookings" aria-labelledby="tab-bookings">
          <BookingsTable />
        </div>
      ) : (
        <div
          role="tabpanel"
          id="panel-giftCards"
          aria-labelledby="tab-giftCards"
        >
          <GiftCardsPanel />
        </div>
      )}
    </div>
  );
}
