"use client";

import { useState } from "react";

import { api } from "@/trpc/react";
import { inputClass, labelClass, secondaryButton } from "./shared";

export type DutyPilot = { email: string; name: string | null };

const sameEmail = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/**
 * Picks one or more duty pilots. Only ASLs (from the ASL group in MyWebLog)
 * can be chosen; if MyWebLog is unavailable, pilots can be typed in manually.
 */
export function PilotFields({
  idPrefix,
  value,
  onChange,
}: {
  idPrefix: string;
  value: DutyPilot[];
  onChange: (value: DutyPilot[]) => void;
}) {
  const [refresh, setRefresh] = useState(false);
  const asl = api.bookingAdmin.aslPilots.useQuery(
    { refresh },
    { staleTime: 5 * 60_000 },
  );
  const [manualName, setManualName] = useState("");
  const [manualEmail, setManualEmail] = useState("");

  const options = asl.data?.pilots ?? [];
  const manual = asl.data?.source === "manual" || asl.isError;
  // Pilots already on the slot that aren't (or are no longer) in the list.
  const extra = value.filter(
    (v) => !options.some((o) => o.email && sameEmail(o.email, v.email)),
  );
  const isSelected = (email: string) =>
    value.some((v) => sameEmail(v.email, email));
  const toggle = (pilot: DutyPilot) =>
    onChange(
      isSelected(pilot.email)
        ? value.filter((v) => !sameEmail(v.email, pilot.email))
        : [...value, pilot],
    );

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-semibold">
        Vakthavende ASL
        <span className="block text-xs font-normal text-[#6f7d72]">
          Velg én eller flere ansvarlige seilflygere. Alle valgte får e-post når
          noen booker, endrer, flytter eller avlyser, med hvem som kommer når
          den dagen.
        </span>
      </legend>

      {asl.isLoading ? (
        <p className="text-sm text-[#6f7d72]">Henter ASLer fra MyWebLog…</p>
      ) : null}
      {(asl.data?.message ?? asl.error?.message) ? (
        <p className="rounded-md bg-[#e9b949]/15 px-3 py-2 text-sm text-[#7a5a0c]">
          {asl.data?.message ?? asl.error?.message} Du kan legge inn pilot
          manuelt – sørg for at vedkommende er ASL.
        </p>
      ) : null}

      <ul className="grid gap-1.5 sm:grid-cols-2">
        {options.map((p) => {
          const email = p.email;
          return (
            <li key={p.myweblogUserId ?? email ?? p.name}>
              <label
                className={`flex items-start gap-2 rounded-md border border-black/10 bg-white px-3 py-2 text-sm ${email ? "cursor-pointer" : "opacity-60"}`}
              >
                <input
                  type="checkbox"
                  className="mt-0.5"
                  disabled={!email}
                  checked={email ? isSelected(email) : false}
                  onChange={() => email && toggle({ email, name: p.name })}
                />
                <span>
                  <span className="font-semibold">{p.name}</span>
                  <span className="block text-xs text-[#6f7d72]">
                    {email ?? "Mangler e-post i MyWebLog"}
                    {p.phone ? ` · ${p.phone}` : ""}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
        {extra.map((p) => (
          <li key={p.email}>
            <label className="flex cursor-pointer items-start gap-2 rounded-md border border-black/10 bg-white px-3 py-2 text-sm">
              <input
                type="checkbox"
                className="mt-0.5"
                checked
                onChange={() => toggle(p)}
              />
              <span>
                <span className="font-semibold">{p.name ?? p.email}</span>
                <span className="block text-xs text-[#6f7d72]">
                  {p.email}
                  {asl.data?.source === "myweblog"
                    ? " · ikke i ASL-gruppen i MyWebLog"
                    : ""}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {asl.data?.source === "myweblog" && options.length === 0 ? (
        <p className="text-sm text-[#6f7d72]">
          Fant ingen medlemmer i ASL-gruppen i MyWebLog.
        </p>
      ) : null}

      {manual ? (
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className={labelClass}>
            Navn
            <input
              type="text"
              maxLength={120}
              autoComplete="off"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            E-post
            <input
              id={`${idPrefix}-manual-pilot-email`}
              type="email"
              autoComplete="off"
              value={manualEmail}
              onChange={(e) => setManualEmail(e.target.value)}
              className={inputClass}
            />
          </label>
          <button
            type="button"
            className={secondaryButton}
            disabled={!/^\S+@\S+\.\S+$/.test(manualEmail.trim())}
            onClick={() => {
              const email = manualEmail.trim().toLowerCase();
              if (!isSelected(email)) {
                onChange([
                  ...value,
                  { email, name: manualName.trim() || null },
                ]);
              }
              setManualName("");
              setManualEmail("");
            }}
          >
            Legg til
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 text-xs text-[#6f7d72]">
        <span>
          {value.length
            ? `${value.length} valgt`
            : "Velg minst én vakthavende ASL."}
        </span>
        {asl.data?.source === "myweblog" ? (
          <button
            type="button"
            className="font-semibold underline decoration-black/20 hover:decoration-black disabled:opacity-60"
            disabled={asl.isFetching}
            onClick={() => (refresh ? void asl.refetch() : setRefresh(true))}
          >
            {asl.isFetching ? "Oppdaterer…" : "Oppdater fra MyWebLog"}
          </button>
        ) : null}
      </div>
      {/* Lets the browser block submit until at least one ASL is chosen. */}
      <input
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        required
        value={value.length ? "ok" : ""}
        onChange={() => undefined}
        onInvalid={(e) =>
          e.currentTarget.setCustomValidity("Velg minst én vakthavende ASL.")
        }
        onInput={(e) => e.currentTarget.setCustomValidity("")}
      />
    </fieldset>
  );
}
