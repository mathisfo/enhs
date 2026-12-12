"use client";

import { useEffect, useState } from "react";

import { formatOsloDate, osloToUtc } from "@/lib/booking/oslo-time";
import { api } from "@/trpc/react";
import {
  cardClass,
  inputClass,
  labelClass,
  minutesToTime,
  Notice,
  optionalText,
  primaryButton,
  secondaryButton,
  timeToMinutes,
  useInvalidateBookingAdmin,
  useNotice,
} from "./shared";
import { PilotFields } from "./pilot-fields";

const MAX_TIMES = 48;

function sortedUnique(times: string[]) {
  return [...new Set(times)].sort().slice(0, MAX_TIMES);
}

export function CreateSlotsForm({ selectedDay }: { selectedDay: string }) {
  const invalidate = useInvalidateBookingAdmin();
  const { notice, ok, fail, clear } = useNotice();

  const [date, setDate] = useState(selectedDay);
  const [startTime, setStartTime] = useState("10:00");
  const [intervalMinutes, setIntervalMinutes] = useState(30);
  const [count, setCount] = useState(6);
  const [singleTime, setSingleTime] = useState("");
  const [times, setTimes] = useState<string[]>([]);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [capacity, setCapacity] = useState(1);
  const [allowAerobatic, setAllowAerobatic] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(true);
  const [pilotName, setPilotName] = useState("");
  const [pilotEmail, setPilotEmail] = useState("");
  const [publicNote, setPublicNote] = useState("");
  const [internalNote, setInternalNote] = useState("");

  useEffect(() => {
    setDate(selectedDay);
  }, [selectedDay]);

  const createSlots = api.bookingAdmin.createSlots.useMutation({
    onSuccess: async (created) => {
      ok(
        `${created.length} slot${created.length === 1 ? "" : "s"} frigitt ${formatOsloDate(osloToUtc(date, "12:00"))}. Vakthavende pilot er varslet på e-post.`,
      );
      setTimes([]);
      await invalidate();
    },
    onError: fail,
  });

  function generateTimes() {
    if (!startTime || intervalMinutes < 5 || count < 1) return;
    const start = timeToMinutes(startTime);
    const generated: string[] = [];
    for (let i = 0; i < count; i++) {
      const minutes = start + i * intervalMinutes;
      if (minutes >= 24 * 60) break;
      generated.push(minutesToTime(minutes));
    }
    setTimes((prev) => sortedUnique([...prev, ...generated]));
  }

  function addSingleTime() {
    if (!/^\d{2}:\d{2}$/.test(singleTime)) return;
    setTimes((prev) => sortedUnique([...prev, singleTime]));
    setSingleTime("");
  }

  return (
    <section className={`${cardClass} p-4 sm:p-6`}>
      <h2 className="text-xl font-semibold">Frigi nye slots</h2>
      <p className="mt-1 text-sm text-[#4f5a54]">
        Velg dato og klokkeslett. Vakthavende pilot får en e-post med oversikt
        over dagen når slots frigis, og ved alle senere endringer og bookinger.
      </p>

      <form
        className="mt-5 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          clear();
          if (times.length === 0) {
            fail({ message: "Legg til minst ett klokkeslett." });
            return;
          }
          createSlots.mutate({
            date,
            times,
            durationMinutes,
            capacity,
            allowAerobatic,
            bookingOpen,
            dutyPilotName: pilotName.trim(),
            dutyPilotEmail: pilotEmail.trim(),
            publicNote: optionalText(publicNote),
            internalNote: optionalText(internalNote),
          });
        }}
      >
        <fieldset className="grid gap-3 sm:grid-cols-4">
          <legend className="sr-only">Generer klokkeslett</legend>
          <label className={labelClass}>
            Dato
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Første start
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Intervall (min)
            <input
              type="number"
              min={5}
              max={480}
              step={5}
              value={intervalMinutes}
              onChange={(e) => setIntervalMinutes(e.target.valueAsNumber || 0)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Antall
            <input
              type="number"
              min={1}
              max={MAX_TIMES}
              value={count}
              onChange={(e) => setCount(e.target.valueAsNumber || 0)}
              className={inputClass}
            />
          </label>
          <div className="flex flex-wrap items-end gap-2 sm:col-span-4">
            <button
              type="button"
              onClick={generateTimes}
              className={secondaryButton}
            >
              Generer tider
            </button>
            <label className="flex items-end gap-2 text-sm font-semibold">
              <span className="pb-2">eller legg til</span>
              <input
                type="time"
                aria-label="Enkelt klokkeslett"
                value={singleTime}
                onChange={(e) => setSingleTime(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSingleTime();
                  }
                }}
                className={inputClass}
              />
            </label>
            <button
              type="button"
              onClick={addSingleTime}
              disabled={!singleTime}
              className={secondaryButton}
            >
              Legg til
            </button>
          </div>
        </fieldset>

        <div>
          <p className="text-sm font-semibold">
            Klokkeslett som frigis ({times.length})
          </p>
          {times.length === 0 ? (
            <p className="mt-1 text-sm text-[#6f7d72]">
              Ingen klokkeslett valgt ennå.
            </p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {times.map((t) => (
                <li
                  key={t}
                  className="flex items-center gap-1 rounded-full bg-[#13251f] py-1 pr-1 pl-3 text-sm font-semibold text-white"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() =>
                      setTimes((prev) => prev.filter((x) => x !== t))
                    }
                    aria-label={`Fjern ${t}`}
                    className="grid h-6 w-6 place-items-center rounded-full hover:bg-white/20"
                  >
                    ×
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => setTimes([])}
                  className="rounded-full px-3 py-1 text-sm font-semibold text-[#9c3f1f] hover:bg-[#c55f3b]/10"
                >
                  Fjern alle
                </button>
              </li>
            </ul>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>
            Varighet (min)
            <input
              type="number"
              required
              min={5}
              max={480}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.valueAsNumber || 0)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Kapasitet (passasjerer per slot)
            <input
              type="number"
              required
              min={1}
              max={50}
              value={capacity}
              onChange={(e) => setCapacity(e.target.valueAsNumber || 0)}
              className={inputClass}
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={allowAerobatic}
              onChange={(e) => setAllowAerobatic(e.target.checked)}
              className="h-4 w-4"
            />
            Tillat akrobatikk
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={bookingOpen}
              onChange={(e) => setBookingOpen(e.target.checked)}
              className="h-4 w-4"
            />
            Åpen for booking med en gang
          </label>
        </div>

        <PilotFields
          idPrefix="create"
          name={pilotName}
          email={pilotEmail}
          onNameChange={setPilotName}
          onEmailChange={setPilotEmail}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>
            Offentlig merknad
            <span className="text-xs font-normal text-[#6f7d72]">
              Vises for kundene ved booking
            </span>
            <textarea
              rows={2}
              maxLength={1000}
              value={publicNote}
              onChange={(e) => setPublicNote(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Intern merknad
            <span className="text-xs font-normal text-[#6f7d72]">
              Kun synlig for administratorer
            </span>
            <textarea
              rows={2}
              maxLength={2000}
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <Notice notice={notice} onClose={clear} />

        <button
          type="submit"
          disabled={createSlots.isPending}
          className={`${primaryButton} w-fit`}
        >
          {createSlots.isPending
            ? "Frigir …"
            : `Frigi ${times.length || ""} slot${times.length === 1 ? "" : "s"}`}
        </button>
      </form>
    </section>
  );
}
