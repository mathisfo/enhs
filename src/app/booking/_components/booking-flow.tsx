"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";

import { type ExperienceTypeKey } from "@/lib/booking/config";
import {
  formatOsloTime,
  osloDateKey,
  osloToUtc,
} from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";

import { BookingCalendar, type DaySummary } from "./booking-calendar";
import { BookingForm } from "./booking-form";
import {
  addMonths,
  compareMonths,
  currentOsloMonth,
  firstDayKey,
  formatDayKey,
  type MonthKey,
} from "./calendar";
import {
  capitalize,
  Card,
  CONTACT_EMAIL,
  ErrorBox,
  errorMessage,
  formatDuration,
  InfoBox,
  remainingLabel,
  secondaryButtonClass,
  Spinner,
} from "./ui";

export function BookingFlow() {
  const [todayKey] = useState(() => osloDateKey(new Date()));
  const [firstMonth] = useState(() => currentOsloMonth());
  const [month, setMonth] = useState<MonthKey>(firstMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [experience, setExperience] = useState<ExperienceTypeKey>("STANDARD");
  const formRef = useRef<HTMLDivElement>(null);

  const range = useMemo(
    () => ({
      from: osloToUtc(firstDayKey(month), "00:00"),
      to: osloToUtc(firstDayKey(addMonths(month, 1)), "00:00"),
    }),
    [month],
  );

  const availability = api.booking.availability.useQuery(range, {
    placeholderData: (previous) => previous,
  });
  // Placeholder data belongs to the previous month; don't show it as this one.
  const slots = useMemo(
    () => (availability.isPlaceholderData ? [] : (availability.data ?? [])),
    [availability.data, availability.isPlaceholderData],
  );

  const days = useMemo(() => {
    const map = new Map<string, DaySummary>();
    for (const slot of slots) {
      const key = osloDateKey(slot.startsAt);
      const summary = map.get(key) ?? {
        bookableSlots: 0,
        freeSeats: 0,
        full: true,
      };
      if (slot.bookable) {
        summary.bookableSlots += 1;
        summary.freeSeats += slot.remaining;
      }
      if (slot.remaining > 0) summary.full = false;
      map.set(key, summary);
    }
    return map;
  }, [slots]);

  const daySlots = useMemo(
    () =>
      selectedDate
        ? slots.filter((slot) => osloDateKey(slot.startsAt) === selectedDate)
        : [],
    [slots, selectedDate],
  );
  const selectedSlot = slots.find(
    (slot) => slot.id === selectedSlotId && slot.bookable,
  );
  const hasBookableInMonth = slots.some(
    (slot) => slot.bookable && osloDateKey(slot.startsAt) >= todayKey,
  );

  function changeMonth(delta: number) {
    setMonth((current) => addMonths(current, delta));
    setSelectedDate(null);
    setSelectedSlotId(null);
  }

  function selectSlot(slotId: string) {
    setSelectedSlotId(slotId);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const loading = availability.isPending || availability.isPlaceholderData;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <Card>
          <p className="mb-5 text-xl font-semibold">1. Velg dag og tidspunkt</p>
          <BookingCalendar
            month={month}
            days={days}
            todayKey={todayKey}
            selectedDate={selectedDate}
            canGoPrev={compareMonths(month, firstMonth) > 0}
            loading={loading}
            onPrev={() => changeMonth(-1)}
            onNext={() => changeMonth(1)}
            onSelectDate={(day) => {
              setSelectedDate(day);
              setSelectedSlotId(null);
            }}
          />
          {availability.isFetching && !loading && (
            <span className="sr-only" role="status">
              Oppdaterer ledige tider
            </span>
          )}
        </Card>

        <Card className="lg:sticky lg:top-28">
          {availability.error ? (
            <div className="flex flex-col gap-4">
              <ErrorBox>
                {errorMessage(
                  availability.error,
                  "Vi klarte ikke å hente ledige tider.",
                )}
              </ErrorBox>
              <button
                type="button"
                onClick={() => void availability.refetch()}
                className={`${secondaryButtonClass} w-fit`}
              >
                Prøv igjen
              </button>
            </div>
          ) : loading ? (
            <Spinner label="Henter ledige tider …" />
          ) : selectedDate ? (
            <div>
              <h2 className="text-xl font-semibold">
                {capitalize(formatDayKey(selectedDate))}
              </h2>
              {daySlots.length === 0 ? (
                <p className="mt-4 text-sm text-[#4f5a54]">
                  Ingen tidspunkter denne dagen.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-3">
                  {daySlots.map((slot) => {
                    const isSelected = slot.id === selectedSlotId;
                    const status = slot.bookable
                      ? remainingLabel(slot.remaining)
                      : slot.remaining === 0
                        ? "Fullt"
                        : "Stengt for booking";
                    return (
                      <li key={slot.id}>
                        <button
                          type="button"
                          disabled={!slot.bookable}
                          onClick={() => selectSlot(slot.id)}
                          aria-pressed={isSelected}
                          className={`flex w-full flex-col gap-1 rounded-lg border p-4 text-left transition ${
                            isSelected
                              ? "border-[#13251f] bg-[#13251f] text-white"
                              : slot.bookable
                                ? "border-black/10 bg-white hover:border-[#13251f]/50"
                                : "cursor-not-allowed border-black/5 bg-black/[0.03] text-[#6f7d72]"
                          }`}
                        >
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="text-lg font-semibold">
                              Kl. {formatOsloTime(slot.startsAt)}
                            </span>
                            <span
                              className={`text-sm font-semibold ${
                                isSelected
                                  ? "text-white"
                                  : slot.bookable
                                    ? "text-[#13251f]"
                                    : "text-[#c55f3b]"
                              }`}
                            >
                              {status}
                            </span>
                          </span>
                          <span
                            className={`text-sm ${
                              isSelected ? "text-white/75" : "text-[#4f5a54]"
                            }`}
                          >
                            Varighet {formatDuration(slot.durationMinutes)}
                            {slot.allowAerobatic ? " · Akrobatikk mulig" : ""}
                          </span>
                          {slot.publicNote && (
                            <span
                              className={`text-sm leading-6 ${
                                isSelected ? "text-white/85" : "text-[#4f5a54]"
                              }`}
                            >
                              {slot.publicNote}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : hasBookableInMonth ? (
            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold">Velg en dag</h2>
              <p className="text-sm leading-6 text-[#4f5a54]">
                Dager med ledige plasser er markert i kalenderen. Velg en dag
                for å se tidspunktene.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold">
                Ingen ledige tider denne måneden
              </h2>
              <p className="text-sm leading-6 text-[#4f5a54]">
                Vi legger ut nye tidspunkter fortløpende gjennom sesongen, når
                vi vet at instruktører og fly er tilgjengelige. Prøv neste
                måned, eller ta kontakt så hjelper vi deg å finne et tidspunkt.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  className={secondaryButtonClass}
                >
                  Se neste måned
                </button>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center px-2 text-sm font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div ref={formRef} className="scroll-mt-28">
        {selectedSlot ? (
          <Card>
            <BookingForm
              slot={selectedSlot}
              experience={selectedSlot.allowAerobatic ? experience : "STANDARD"}
              onExperienceChange={setExperience}
            />
          </Card>
        ) : selectedSlotId ? (
          <InfoBox>
            Tidspunktet du valgte er ikke lenger ledig. Velg et annet tidspunkt.
          </InfoBox>
        ) : null}
      </div>

      <p className="text-sm text-[#4f5a54]">
        Har du allerede booket?{" "}
        <Link
          href="/booking/administrer"
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          Administrer bookingen
        </Link>
      </p>
    </div>
  );
}
