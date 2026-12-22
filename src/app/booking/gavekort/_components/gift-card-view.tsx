"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { formatNok, MAX_PASSENGER_WEIGHT_KG } from "@/lib/booking/config";
import { formatOsloDate } from "@/lib/booking/oslo-time";
import { api, type RouterOutputs } from "@/trpc/react";

import {
  Card,
  CONTACT_EMAIL,
  ErrorBox,
  errorMessage,
  InfoBox,
  primaryButtonClass,
  secondaryButtonClass,
  Spinner,
  SuccessBox,
} from "../../_components/ui";

type GiftCardView = RouterOutputs["booking"]["giftCard"];

const POLL_INTERVAL_MS = 2000;
const POLL_MAX_ATTEMPTS = 30;

export function GiftCardPage() {
  const params = useSearchParams();
  const token = params.get("token");
  const fromVipps = params.get("fra") === "vipps";
  if (!token) {
    return (
      <ErrorBox>
        Lenken mangler. Åpne gavekortet fra lenken i e-posten du fikk.
      </ErrorBox>
    );
  }
  return <GiftCardByToken key={token} token={token} fromVipps={fromVipps} />;
}

function GiftCardByToken({
  token,
  fromVipps,
}: {
  token: string;
  fromVipps: boolean;
}) {
  const utils = api.useUtils();
  const query = api.booking.giftCard.useQuery({ token }, { retry: false });
  const card = query.data;

  // Back from Vipps the payment may not be registered yet; poll for a while.
  const [pollTimedOut, setPollTimedOut] = useState(false);
  const refresh = api.booking.refreshGiftCard.useMutation();
  const refreshRef = useRef(refresh.mutateAsync);
  refreshRef.current = refresh.mutateAsync;
  const isPending = card?.status === "PENDING_PAYMENT";
  const shouldPoll = fromVipps && isPending && !pollTimedOut;

  useEffect(() => {
    if (!shouldPoll) return;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      attempts += 1;
      try {
        const view = await refreshRef.current({ token });
        if (cancelled) return;
        utils.booking.giftCard.setData({ token }, view);
        if (view.status !== "PENDING_PAYMENT") return;
      } catch {
        if (cancelled) return;
      }
      if (attempts >= POLL_MAX_ATTEMPTS) {
        setPollTimedOut(true);
        return;
      }
      timer = setTimeout(() => void tick(), POLL_INTERVAL_MS);
    };
    timer = setTimeout(() => void tick(), 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [shouldPoll, token, utils]);

  if (query.isPending) return <Spinner label="Henter gavekortet …" />;
  if (query.error || !card) {
    return (
      <ErrorBox>{errorMessage(query.error, "Fant ikke gavekortet.")}</ErrorBox>
    );
  }

  if (card.status === "PENDING_PAYMENT") {
    return (
      <Card className="max-w-2xl">
        {shouldPoll ? (
          <Spinner label="Venter på bekreftelse fra Vipps …" />
        ) : (
          <InfoBox>
            Vi har ikke fått bekreftelse på betalingen fra Vipps ennå. Har du
            godkjent betalingen, blir gavekortet klart i løpet av kort tid –
            last inn siden på nytt om litt. Ta kontakt på {CONTACT_EMAIL} hvis
            det ikke ordner seg.
          </InfoBox>
        )}
      </Card>
    );
  }

  if (card.status === "PAYMENT_FAILED") {
    return (
      <Card className="max-w-2xl">
        <h2 className="text-2xl font-semibold">Betalingen ble ikke fullført</h2>
        <p className="mt-3 leading-7 text-[#4f5a54]">
          Gavekortet ble ikke kjøpt, og ingenting er trukket. Du kan prøve
          igjen.
        </p>
        <Link
          href="/booking/gavekort"
          className={`${primaryButtonClass} mt-5 w-full sm:w-fit`}
        >
          Prøv igjen
        </Link>
      </Card>
    );
  }

  if (card.status === "REFUNDED") {
    return (
      <Card className="max-w-2xl">
        <h2 className="text-2xl font-semibold">Gavekortet er refundert</h2>
        <p className="mt-3 leading-7 text-[#4f5a54]">
          Pengene er betalt tilbake, og gavekortet kan ikke lenger brukes.
        </p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 print:hidden">
        {fromVipps && card.status === "PAID" && (
          <SuccessBox>
            Takk! Betalingen er gjennomført, og gavekortet er sendt til deg på
            e-post. Skriv det ut eller send lenken videre.
          </SuccessBox>
        )}
        {card.expired && (
          <InfoBox>
            Gavekortet gikk ut{" "}
            {card.validUntil ? formatOsloDate(card.validUntil) : ""}. Ta kontakt
            med klubben på {CONTACT_EMAIL} hvis du har spørsmål.
          </InfoBox>
        )}
        {card.status === "REDEEMED" && (
          <InfoBox>
            Gavekortet er brukt
            {card.redeemedAt ? ` (${formatOsloDate(card.redeemedAt)})` : ""}.
          </InfoBox>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className={primaryButtonClass}
          >
            Skriv ut gavekortet
          </button>
          <Link href="/gave" className={secondaryButtonClass}>
            Til gavesiden
          </Link>
        </div>
      </div>
      <PrintableGiftCard card={card} />
    </div>
  );
}

function PrintableGiftCard({ card }: { card: GiftCardView }) {
  return (
    <article
      aria-label="Gavekort"
      className="mx-auto w-full max-w-3xl overflow-hidden rounded-xl border border-black/10 bg-white shadow-lg print:max-w-none print:rounded-none print:border-0 print:shadow-none"
    >
      <div className="relative h-56 bg-[#d8d4c9] sm:h-72 print:h-64">
        <Image
          src="/dw-i-lufta.jpg"
          alt="Seilfly fra Drammen Flyklubb i luften"
          fill
          priority
          sizes="(min-width: 768px) 48rem, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#13251f]/85 via-[#13251f]/20 to-transparent" />
        <div className="absolute right-6 bottom-5 left-6 text-white sm:right-10 sm:left-10">
          <p className="text-xs font-semibold tracking-[0.28em] uppercase opacity-80">
            Gavekort · Drammen Flyklubb
          </p>
          <h2 className="mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
            {card.experienceLabel}
          </h2>
        </div>
      </div>

      <div className="flex flex-col gap-6 p-6 sm:p-10">
        <div>
          <p className="text-sm font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
            Til
          </p>
          <p className="mt-1 text-3xl font-semibold">{card.recipientName}</p>
          {card.greeting && (
            <p className="mt-4 text-lg leading-8 whitespace-pre-line text-[#4f5a54] italic">
              {card.greeting}
            </p>
          )}
        </div>

        <p className="leading-7 text-[#4f5a54]">
          En opplevelsestur med seilfly fra Hokksund flyplass sammen med en
          erfaren instruktør fra Drammen Flyklubb. Verdi{" "}
          {formatNok(card.priceOre)}.
        </p>

        <div className="grid gap-4 rounded-lg bg-[#f7f4ee] p-5 sm:grid-cols-2 print:grid-cols-2 print:border print:border-black/15">
          <div>
            <p className="text-sm font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
              Gavekortnummer
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-wider">
              {card.code}
            </p>
          </div>
          {card.validUntil && (
            <div>
              <p className="text-sm font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                Gyldig til og med
              </p>
              <p className="mt-1 text-2xl font-semibold">
                {formatOsloDate(card.validUntil)}
              </p>
            </div>
          )}
        </div>

        <div>
          <h3 className="font-semibold">Slik bruker du gavekortet</h3>
          <p className="mt-2 leading-7 text-[#4f5a54]">
            Ta kontakt med Seilflygruppa på{" "}
            <span className="font-semibold text-[#19201d]">
              {CONTACT_EMAIL}
            </span>{" "}
            og oppgi gavekortnummeret, så avtaler vi et tidspunkt. Vi flyr mest
            fra slutten av april til september/oktober, vanligvis onsdag
            ettermiddag og i helgene.
          </p>
          <p className="mt-2 text-sm leading-6 text-[#6f7d72]">
            Gavekortet er gyldig i ett år fra kjøpsdatoen. Passasjeren må veie
            maks {MAX_PASSENGER_WEIGHT_KG} kg.
          </p>
        </div>
      </div>
    </article>
  );
}
