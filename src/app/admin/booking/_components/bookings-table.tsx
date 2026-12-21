"use client";

import { Fragment, useEffect, useState } from "react";

import {
  BOOKING_STATUS_LABELS,
  EXPERIENCES,
  formatNok,
} from "@/lib/booking/config";
import { formatOsloDate, formatOsloTime } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import { BookingActions } from "./booking-actions";
import { CancellationInfo, ContactInfo, PaymentSummary } from "./booking-item";
import {
  type BookingStatus,
  BookingStatusBadge,
  cardClass,
  inputClass,
  labelClass,
} from "./shared";

const STATUSES = Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[];
const TAKE = 200;

export function BookingsTable() {
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(true);
  const [needsAttention, setNeedsAttention] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = api.bookingAdmin.listBookings.useQuery({
    status: status || undefined,
    search: search || undefined,
    upcomingOnly,
    needsAttention,
    take: TAKE,
  });
  const bookings = query.data ?? [];

  return (
    <section className="flex flex-col gap-4" aria-label="Alle bookinger">
      <form
        role="search"
        className={`${cardClass} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] lg:items-end`}
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(searchInput.trim());
        }}
      >
        <label className={labelClass}>
          Søk
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Navn, e-post, telefon eller referanse"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as BookingStatus | "")}
            className={inputClass}
          >
            <option value="">Alle statuser</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {BOOKING_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold lg:pb-2">
          <input
            type="checkbox"
            checked={upcomingOnly}
            onChange={(e) => setUpcomingOnly(e.target.checked)}
            className="h-4 w-4"
          />
          Kun kommende
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold lg:pb-2">
          <input
            type="checkbox"
            checked={needsAttention}
            onChange={(e) => setNeedsAttention(e.target.checked)}
            className="h-4 w-4"
          />
          Trenger oppfølging
        </label>
      </form>

      {query.error && (
        <p className="rounded-md bg-[#c55f3b]/10 px-4 py-2.5 text-sm text-[#9c3f1f]">
          {query.error.message}
        </p>
      )}

      <p className="text-sm text-[#4f5a54]" aria-live="polite">
        {query.isLoading
          ? "Laster …"
          : `${bookings.length} booking${bookings.length === 1 ? "" : "er"}${bookings.length >= TAKE ? ` (viser de første ${TAKE})` : ""}`}
      </p>

      {bookings.length > 0 && (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-black/10 text-xs tracking-wide text-[#6f7d72] uppercase">
              <tr>
                <th scope="col" className="px-3 py-2.5">
                  Tidspunkt
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Passasjer
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Kontakt
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Type
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Status
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Beløp
                </th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const expanded = expandedId === b.id;
                const toggle = () => setExpandedId(expanded ? null : b.id);
                return (
                  <Fragment key={b.id}>
                    <tr
                      onClick={(e) => {
                        // Let links (tel:/mailto:) work without toggling.
                        if ((e.target as HTMLElement).closest("a")) return;
                        toggle();
                      }}
                      className={`cursor-pointer border-b border-black/5 align-top transition hover:bg-white ${
                        expanded ? "bg-white" : ""
                      } ${b.paymentError ? "bg-[#c55f3b]/5" : ""}`}
                    >
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggle();
                          }}
                          className="text-left font-semibold underline decoration-black/20 hover:decoration-black"
                        >
                          <span className="capitalize">
                            {formatOsloDate(b.slot.startsAt)}
                          </span>{" "}
                          kl. {formatOsloTime(b.slot.startsAt)}
                        </button>
                        <span className="block text-xs text-[#6f7d72]">
                          {b.reference}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        {b.passengerName}
                        <span className="block text-xs text-[#6f7d72]">
                          {b.passengerWeightKg} kg
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <ContactInfo booking={b} />
                      </td>
                      <td className="px-3 py-2.5">
                        {EXPERIENCES[b.experienceType].label}
                      </td>
                      <td className="px-3 py-2.5">
                        <BookingStatusBadge booking={b} />
                        <CancellationInfo
                          booking={b}
                          className="mt-1 max-w-56 text-xs"
                        />
                        {b.paymentError && (
                          <span className="mt-1 block text-xs font-semibold text-[#9c3f1f]">
                            {b.paymentError}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="font-semibold">
                          {formatNok(b.priceOre)}
                        </span>
                        <span className="block">
                          <PaymentSummary booking={b} />
                        </span>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="border-b border-black/10 bg-white">
                        <td colSpan={6} className="px-3 pb-4">
                          <BookingActions booking={b} detailsInitiallyOpen />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
