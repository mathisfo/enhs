"use client";

import Link from "next/link";
import { useState } from "react";

import {
  BOOKING_CUTOFF_HOURS,
  CUSTOMER_CANCELLATION_LIMIT_HOURS,
  EXPERIENCE_TYPES,
  EXPERIENCES,
  formatNok,
  MAX_PASSENGER_WEIGHT_KG,
  PAYMENT_HOLD_MINUTES,
  type ExperienceTypeKey,
} from "@/lib/booking/config";
import { formatOsloDateTime } from "@/lib/booking/oslo-time";
import { api, type RouterOutputs } from "@/trpc/react";

import {
  BOOKING_EMAIL_STORAGE_KEY,
  capitalize,
  ErrorBox,
  errorMessage,
  FieldError,
  formatDuration,
  inputClass,
  vippsButtonClass,
  zodFieldErrors,
} from "./ui";

type Slot = RouterOutputs["booking"]["availability"][number];

const MIN_WEIGHT_KG = 20;

export function BookingForm({
  slot,
  experience,
  onExperienceChange,
}: {
  slot: Slot;
  experience: ExperienceTypeKey;
  onExperienceChange: (experience: ExperienceTypeKey) => void;
}) {
  const utils = api.useUtils();
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selfPassenger, setSelfPassenger] = useState(false);
  const [passengerName, setPassengerName] = useState("");
  const [weight, setWeight] = useState("");
  const [comment, setComment] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptRequirements, setAcceptRequirements] = useState(false);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const [redirecting, setRedirecting] = useState(false);

  const create = api.booking.create.useMutation({
    onSuccess: ({ redirectUrl }) => {
      setRedirecting(true);
      try {
        window.localStorage.setItem(BOOKING_EMAIL_STORAGE_KEY, email.trim());
      } catch {
        // Storage may be unavailable (private mode); the e-mail link still works.
      }
      window.location.href = redirectUrl;
    },
    onError: () => {
      void utils.booking.availability.invalidate();
    },
  });

  const serverErrors = zodFieldErrors(create.error);
  const fieldError = (name: string) => localErrors[name] ?? serverErrors[name];

  const effectivePassengerName = selfPassenger ? contactName : passengerName;
  const selected = EXPERIENCES[experience];
  const busy = create.isPending || redirecting;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    const weightKg = Number(weight);
    if (!Number.isInteger(weightKg) || weightKg < MIN_WEIGHT_KG) {
      errors.passengerWeightKg = "Oppgi vekt i hele kilo.";
    } else if (weightKg > MAX_PASSENGER_WEIGHT_KG) {
      errors.passengerWeightKg = `Maks vekt for passasjer er ${MAX_PASSENGER_WEIGHT_KG} kg.`;
    }
    if (!effectivePassengerName.trim()) {
      errors.passengerName = "Oppgi navnet til passasjeren.";
    }
    if (!acceptTerms) errors.acceptTerms = "Du må godta vilkårene.";
    if (!acceptRequirements) {
      errors.acceptRequirements = "Du må bekrefte kravene til passasjer.";
    }
    setLocalErrors(errors);
    if (Object.keys(errors).length > 0) return;

    create.mutate({
      slotId: slot.id,
      experienceType: experience,
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      passengerName: effectivePassengerName.trim(),
      passengerWeightKg: weightKg,
      comment: comment.trim() ? comment.trim() : null,
      acceptTerms: true,
    });
  }

  const describedBy = (name: string) =>
    fieldError(name) ? `${name}-error` : undefined;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <fieldset>
        <legend className="text-xl font-semibold">2. Velg type tur</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {EXPERIENCE_TYPES.map((type) => {
            const option = EXPERIENCES[type];
            const disabled = type === "AEROBATIC" && !slot.allowAerobatic;
            const checked = experience === type;
            return (
              <label
                key={type}
                className={`relative flex cursor-pointer flex-col gap-2 rounded-lg border p-5 transition ${
                  checked
                    ? "border-[#13251f] bg-white shadow-sm ring-1 ring-[#13251f]"
                    : "border-black/10 bg-white/60 hover:border-[#13251f]/40"
                } ${disabled ? "cursor-not-allowed opacity-60 hover:border-black/10" : ""}`}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="experience"
                      value={type}
                      checked={checked}
                      disabled={disabled}
                      onChange={() => onExperienceChange(type)}
                      className="h-4 w-4 accent-[#13251f]"
                    />
                    <span className="font-semibold">{option.label}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-[#f0e8dc] px-3 py-1 text-sm font-semibold">
                    {formatNok(option.priceOre)}
                  </span>
                </span>
                <span className="text-sm leading-6 text-[#4f5a54]">
                  {option.description}
                </span>
                {disabled && (
                  <span className="text-sm leading-6 text-[#9c3f1f]">
                    Akrobatikk er ikke tilgjengelig på dette tidspunktet. Velg
                    et annet tidspunkt hvis du ønsker akrotur.
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="text-xl font-semibold">3. Kontaktinformasjon</legend>
        <p className="-mt-1 text-sm leading-6 text-[#4f5a54]">
          Vi sender bekreftelse og lenke for å administrere bookingen til
          e-postadressen du oppgir.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
            Navn
            <input
              type="text"
              name="contactName"
              autoComplete="name"
              required
              maxLength={120}
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              aria-invalid={!!fieldError("contactName")}
              aria-describedby={describedBy("contactName")}
              className={inputClass}
            />
            <FieldError
              id="contactName-error"
              message={fieldError("contactName")}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            E-post
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!fieldError("email")}
              aria-describedby={describedBy("email")}
              className={inputClass}
            />
            <FieldError id="email-error" message={fieldError("email")} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Telefon
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              required
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={!!fieldError("phone")}
              aria-describedby={describedBy("phone")}
              className={inputClass}
            />
            <FieldError id="phone-error" message={fieldError("phone")} />
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="text-xl font-semibold">4. Passasjer</legend>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={selfPassenger}
            onChange={(e) => setSelfPassenger(e.target.checked)}
            className="h-4 w-4 accent-[#13251f]"
          />
          Jeg er selv passasjer
        </label>
        <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Passasjerens navn
            <input
              type="text"
              name="passengerName"
              required
              maxLength={120}
              value={effectivePassengerName}
              disabled={selfPassenger}
              onChange={(e) => setPassengerName(e.target.value)}
              aria-invalid={!!fieldError("passengerName")}
              aria-describedby={describedBy("passengerName")}
              className={inputClass}
            />
            <FieldError
              id="passengerName-error"
              message={fieldError("passengerName")}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Vekt (kg)
            <input
              type="number"
              name="passengerWeightKg"
              inputMode="numeric"
              required
              min={MIN_WEIGHT_KG}
              max={MAX_PASSENGER_WEIGHT_KG}
              step={1}
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              aria-invalid={!!fieldError("passengerWeightKg")}
              aria-describedby={`weight-hint${
                fieldError("passengerWeightKg")
                  ? " passengerWeightKg-error"
                  : ""
              }`}
              className={inputClass}
            />
            <span
              id="weight-hint"
              className="text-xs font-normal text-[#6f7d72]"
            >
              Maks {MAX_PASSENGER_WEIGHT_KG} kg, inkludert klær.
            </span>
            <FieldError
              id="passengerWeightKg-error"
              message={fieldError("passengerWeightKg")}
            />
          </label>
        </div>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Kommentar / opplysninger til piloten
          <textarea
            name="comment"
            rows={4}
            maxLength={2000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="F.eks. at turen er en gave, ønsker for turen eller behov piloten bør kjenne til."
            aria-invalid={!!fieldError("comment")}
            aria-describedby={describedBy("comment")}
            className={`${inputClass} resize-y`}
          />
          <FieldError id="comment-error" message={fieldError("comment")} />
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="text-xl font-semibold">5. Bekreft</legend>

        <div className="rounded-lg bg-[#13251f] p-5 text-white sm:p-6">
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Oppsummering
          </p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-white/60">Tidspunkt</dt>
              <dd className="font-semibold">
                {capitalize(formatOsloDateTime(slot.startsAt))}
              </dd>
            </div>
            <div>
              <dt className="text-white/60">Varighet</dt>
              <dd className="font-semibold">
                {formatDuration(slot.durationMinutes)} inkl. forberedelser
              </dd>
            </div>
            <div>
              <dt className="text-white/60">Tur</dt>
              <dd className="font-semibold">{selected.label}</dd>
            </div>
            <div>
              <dt className="text-white/60">Passasjer</dt>
              <dd className="font-semibold">
                {effectivePassengerName.trim() || "–"}
                {weight ? `, ${weight} kg` : ""}
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-white/15 pt-4">
            <span className="text-white/75">Pris</span>
            <span className="text-2xl font-semibold">
              {formatNok(selected.priceOre)}
            </span>
          </div>
          <p className="mt-4 text-sm leading-6 text-white/75">
            Beløpet reserveres i Vipps når du bestiller, og trekkes først når
            turen er gjennomført. Avlyses turen på grunn av vær, eller du
            avbestiller mer enn {CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før,
            får du hele beløpet tilbake.
          </p>
        </div>

        <label className="flex items-start gap-3 text-sm leading-6">
          <input
            type="checkbox"
            required
            checked={acceptRequirements}
            onChange={(e) => setAcceptRequirements(e.target.checked)}
            aria-invalid={!!fieldError("acceptRequirements")}
            aria-describedby={describedBy("acceptRequirements")}
            className="mt-1 h-4 w-4 shrink-0 accent-[#13251f]"
          />
          <span>
            Jeg bekrefter at passasjeren veier maks {MAX_PASSENGER_WEIGHT_KG}{" "}
            kg, er under ca. 2 meter høy, vil være edru og er i normalt god
            fysisk form.
            {experience === "AEROBATIC" &&
              " Passasjeren tåler i tillegg de ekstra påkjenningene (G-krefter) en akrobatikktur gir."}
            <FieldError
              id="acceptRequirements-error"
              message={fieldError("acceptRequirements")}
            />
          </span>
        </label>

        <label className="flex items-start gap-3 text-sm leading-6">
          <input
            type="checkbox"
            required
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            aria-invalid={!!fieldError("acceptTerms")}
            aria-describedby={describedBy("acceptTerms")}
            className="mt-1 h-4 w-4 shrink-0 accent-[#13251f]"
          />
          <span>
            Jeg har lest og godtar{" "}
            <Link
              href="/booking/vilkar"
              target="_blank"
              rel="noopener"
              className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
            >
              vilkårene for opplevelsestur
              <span className="sr-only"> (åpnes i ny fane)</span>
            </Link>
            .
            <FieldError
              id="acceptTerms-error"
              message={fieldError("acceptTerms")}
            />
          </span>
        </label>

        {create.error && (
          <ErrorBox>
            {errorMessage(
              create.error,
              "Noe gikk galt da vi skulle opprette bookingen. Prøv igjen.",
            )}
          </ErrorBox>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={busy}
            className={`${vippsButtonClass} w-full sm:w-auto`}
          >
            {redirecting
              ? "Sender deg til Vipps …"
              : create.isPending
                ? "Oppretter booking …"
                : `Betal med Vipps · ${formatNok(selected.priceOre)}`}
          </button>
          <p className="text-xs leading-5 text-[#6f7d72]">
            Plassen holdes av i {PAYMENT_HOLD_MINUTES} minutter mens du
            fullfører i Vipps. Booking stenger {BOOKING_CUTOFF_HOURS} timer før
            avgang.
          </p>
        </div>
      </fieldset>
    </form>
  );
}
