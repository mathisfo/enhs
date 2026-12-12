"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { api } from "@/trpc/react";

import { ErrorBox, errorMessage, secondaryButtonClass } from "./ui";

function safeReturnUrl(returnUrl: string | null): string {
  if (returnUrl) {
    try {
      const url = new URL(returnUrl, window.location.origin);
      if (url.origin === window.location.origin) return url.toString();
    } catch {
      // Fall through to the default.
    }
  }
  return "/booking/administrer";
}

export function VippsMock() {
  const params = useSearchParams();
  const reference = params.get("reference");
  const returnUrl = params.get("returnUrl");
  const [choice, setChoice] = useState<boolean | null>(null);

  const mockPayment = api.booking.mockPayment.useMutation({
    onSuccess: () => {
      window.location.href = safeReturnUrl(returnUrl);
    },
  });
  const busy = mockPayment.isPending || mockPayment.isSuccess;

  function resolve(approve: boolean) {
    if (!reference) return;
    setChoice(approve);
    mockPayment.mutate({ reference, approve });
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-black/10 bg-white shadow-lg">
      <div className="bg-[#ff5b24] px-6 py-5 text-white">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase">
          Kun utvikling
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Simulert Vipps</h1>
      </div>
      <div className="flex flex-col gap-5 p-6">
        <p className="text-sm leading-6 text-[#4f5a54]">
          Denne siden erstatter Vipps når appen kjører uten Vipps-nøkler. Ingen
          ekte betaling blir gjennomført.
        </p>
        {reference ? (
          <p className="rounded-md bg-[#f7f4ee] px-4 py-3 font-mono text-sm break-all">
            Referanse: {reference}
          </p>
        ) : (
          <ErrorBox>Mangler betalingsreferanse i lenken.</ErrorBox>
        )}
        {mockPayment.error && (
          <ErrorBox>
            {mockPayment.error.data?.code === "NOT_FOUND"
              ? "Simulert Vipps er ikke aktivert i dette miljøet."
              : errorMessage(mockPayment.error, "Noe gikk galt.")}
          </ErrorBox>
        )}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            disabled={!reference || busy}
            onClick={() => resolve(true)}
            className="rounded-full bg-[#ff5b24] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e94e1b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy && choice === true ? "Godkjenner …" : "Godkjenn betaling"}
          </button>
          <button
            type="button"
            disabled={!reference || busy}
            onClick={() => resolve(false)}
            className={secondaryButtonClass}
          >
            {busy && choice === false ? "Avbryter …" : "Avbryt"}
          </button>
        </div>
      </div>
    </div>
  );
}
