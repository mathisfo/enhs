"use client";

import Link from "next/link";
import { useState } from "react";

import {
  EXPERIENCE_TYPES,
  EXPERIENCES,
  formatNok,
  MAX_PASSENGER_WEIGHT_KG,
  type ExperienceTypeKey,
} from "@/lib/booking/config";
import { api } from "@/trpc/react";

import {
  ErrorBox,
  errorMessage,
  FieldError,
  inputClass,
  vippsButtonClass,
  zodFieldErrors,
} from "../../_components/ui";

export function GiftCardForm() {
  const [experience, setExperience] = useState<ExperienceTypeKey>("STANDARD");
  const [recipientName, setRecipientName] = useState("");
  const [greeting, setGreeting] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const [redirecting, setRedirecting] = useState(false);

  const create = api.booking.createGiftCard.useMutation({
    onSuccess: ({ redirectUrl }) => {
      setRedirecting(true);
      window.location.href = redirectUrl;
    },
  });

  const serverErrors = zodFieldErrors(create.error);
  const fieldError = (name: string) => localErrors[name] ?? serverErrors[name];
  const describedBy = (name: string) =>
    fieldError(name) ? `${name}-error` : undefined;
  const selected = EXPERIENCES[experience];
  const busy = create.isPending || redirecting;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!recipientName.trim()) {
      errors.recipientName = "Skriv hvem gavekortet er til.";
    }
    if (!acceptTerms) errors.acceptTerms = "Du må godta vilkårene.";
    setLocalErrors(errors);
    if (Object.keys(errors).length > 0) return;
    create.mutate({
      experienceType: experience,
      recipientName: recipientName.trim(),
      greeting: greeting.trim() ? greeting.trim() : null,
      buyerName: buyerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      acceptTerms: true,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <fieldset>
        <legend className="text-xl font-semibold">1. Velg type tur</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {EXPERIENCE_TYPES.map((type) => {
            const option = EXPERIENCES[type];
            const checked = experience === type;
            return (
              <label
                key={type}
                className={`relative flex cursor-pointer flex-col gap-2 rounded-lg border p-5 transition ${
                  checked
                    ? "border-[#13251f] bg-white shadow-sm ring-1 ring-[#13251f]"
                    : "border-black/10 bg-white/60 hover:border-[#13251f]/40"
                }`}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="experience"
                      value={type}
                      checked={checked}
                      onChange={() => setExperience(type)}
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
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="text-xl font-semibold">2. Gavekortet</legend>
        <p className="-mt-1 text-sm leading-6 text-[#4f5a54]">
          Dette står på gavekortet du kan skrive ut.
        </p>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Til
          <input
            type="text"
            name="recipientName"
            required
            maxLength={120}
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="Navnet til den som får gaven"
            aria-invalid={!!fieldError("recipientName")}
            aria-describedby={describedBy("recipientName")}
            className={inputClass}
          />
          <FieldError
            id="recipientName-error"
            message={fieldError("recipientName")}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Hilsen (valgfritt)
          <textarea
            name="greeting"
            rows={3}
            maxLength={300}
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            placeholder="F.eks. Gratulerer med dagen! Hilsen Kari og Ola"
            aria-invalid={!!fieldError("greeting")}
            aria-describedby={describedBy("greeting")}
            className={`${inputClass} resize-y`}
          />
          <FieldError id="greeting-error" message={fieldError("greeting")} />
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="text-xl font-semibold">3. Deg som kjøper</legend>
        <p className="-mt-1 text-sm leading-6 text-[#4f5a54]">
          Vi sender kvittering og lenken til gavekortet til e-postadressen du
          oppgir.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
            Navn
            <input
              type="text"
              name="buyerName"
              autoComplete="name"
              required
              maxLength={120}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              aria-invalid={!!fieldError("buyerName")}
              aria-describedby={describedBy("buyerName")}
              className={inputClass}
            />
            <FieldError
              id="buyerName-error"
              message={fieldError("buyerName")}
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
        <legend className="text-xl font-semibold">4. Bekreft</legend>

        <div className="rounded-lg bg-[#13251f] p-5 text-white sm:p-6">
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Oppsummering
          </p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-white/60">Gavekort på</dt>
              <dd className="font-semibold">{selected.label}</dd>
            </div>
            <div>
              <dt className="text-white/60">Til</dt>
              <dd className="font-semibold">{recipientName.trim() || "–"}</dd>
            </div>
          </dl>
          <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-white/15 pt-4">
            <span className="text-white/75">Pris</span>
            <span className="text-2xl font-semibold">
              {formatNok(selected.priceOre)}
            </span>
          </div>
          <ul className="mt-4 flex flex-col gap-1.5 text-sm leading-6 text-white/75">
            <li>
              Beløpet trekkes i Vipps med en gang, og du får gavekortet på
              e-post.
            </li>
            <li>Gavekortet kan skrives ut og har ingen utløpsdato.</li>
            <li>
              Mottakeren tar kontakt med flyklubben for å avtale tidspunkt.
            </li>
          </ul>
        </div>

        <p className="text-sm leading-6 text-[#4f5a54]">
          Passasjeren må veie maks {MAX_PASSENGER_WEIGHT_KG} kg, være under ca.
          2 meter høy, være edru og i normalt god fysisk form. Akrobatikk krever
          i tillegg at kroppen tåler større påkjenninger.
        </p>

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
              href="/booking/vilkar#gavekort"
              target="_blank"
              rel="noopener"
              className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
            >
              vilkårene for gavekort og opplevelsestur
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
              "Noe gikk galt da vi skulle opprette gavekortet. Prøv igjen.",
            )}
          </ErrorBox>
        )}

        <button
          type="submit"
          disabled={busy}
          className={`${vippsButtonClass} w-full sm:w-fit`}
        >
          {redirecting
            ? "Sender deg til Vipps …"
            : create.isPending
              ? "Oppretter gavekort …"
              : `Betal med Vipps · ${formatNok(selected.priceOre)}`}
        </button>
      </fieldset>
    </form>
  );
}
