"use client";

import { api } from "@/trpc/react";
import { inputClass, labelClass } from "./shared";

/** Duty pilot name + e-mail with suggestions from previously used pilots. */
export function PilotFields({
  idPrefix,
  name,
  email,
  onNameChange,
  onEmailChange,
}: {
  idPrefix: string;
  name: string;
  email: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
}) {
  const pilots = api.bookingAdmin.pilots.useQuery(undefined, {
    staleTime: 5 * 60_000,
  });
  const known = pilots.data ?? [];
  const names = [
    ...new Set(
      known.flatMap((p) => (p.dutyPilotName ? [p.dutyPilotName] : [])),
    ),
  ];

  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="mb-2 text-sm font-semibold">
        Vakthavende pilot
        <span className="block text-xs font-normal text-[#6f7d72]">
          Piloten får e-post med oversikt over dagens slots og bookinger, og
          varsles ved alle endringer.
        </span>
      </legend>
      <label className={labelClass}>
        Navn
        <input
          type="text"
          required
          maxLength={120}
          list={`${idPrefix}-pilot-names`}
          autoComplete="off"
          value={name}
          onChange={(e) => {
            const value = e.target.value;
            onNameChange(value);
            const match = known.find((p) => p.dutyPilotName === value);
            if (match && !email) onEmailChange(match.dutyPilotEmail);
          }}
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        E-post
        <input
          type="email"
          required
          list={`${idPrefix}-pilot-emails`}
          autoComplete="off"
          value={email}
          onChange={(e) => {
            const value = e.target.value;
            onEmailChange(value);
            const match = known.find(
              (p) => p.dutyPilotEmail.toLowerCase() === value.toLowerCase(),
            );
            if (match?.dutyPilotName && !name)
              onNameChange(match.dutyPilotName);
          }}
          className={inputClass}
        />
      </label>
      <datalist id={`${idPrefix}-pilot-names`}>
        {names.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      <datalist id={`${idPrefix}-pilot-emails`}>
        {known.map((p) => (
          <option key={p.dutyPilotEmail} value={p.dutyPilotEmail}>
            {p.dutyPilotName ?? ""}
          </option>
        ))}
      </datalist>
    </fieldset>
  );
}
