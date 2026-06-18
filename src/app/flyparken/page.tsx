import { type Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import {
  type AircraftStatus,
  type FleetSectionKey,
} from "@/server/api/routers/fleet";
import { type RouterOutputs } from "@/trpc/react";
import { api } from "@/trpc/server";
import { AircraftCard, STATUS_CONFIG } from "./_components/aircraft-card";

export const metadata: Metadata = {
  title: "Flyparken | Drammen Flyklubb",
  description:
    "Oversikt over flyparken til Drammen Flyklubb med sanntidsstatus fra MyWebLog.",
};

const SECTION_META: {
  key: FleetSectionKey;
  title: string;
  href: string;
  text: string;
}[] = [
  {
    key: "seilfly",
    title: "Seilfly",
    href: "/seilfly",
    text: "Seilflyene våre brukes til skoling, trening og konkurranse. Sjekk status før du melder deg på i MyWebLog.",
  },
  {
    key: "motorfly",
    title: "Motorfly",
    href: "/motorfly",
    text: "Motorflyene dekker skoling, turflyging og slep av seilfly.",
  },
  {
    key: "sportsfly",
    title: "Sportsfly",
    href: "/sportsfly",
    text: "Sportsflyene gir rimelig og moderne flyging for medlemmene våre.",
  },
];

const STATUS_ORDER: AircraftStatus[] = ["ok", "anmerkning", "grounded"];

export default async function FlyparkenPage() {
  // `const` so the non-null narrowing below is preserved inside the .map() closure.
  const fleet: RouterOutputs["fleet"]["list"] | null = await api.fleet
    .list()
    .catch(() => null);

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto max-w-7xl px-5 pt-12 pb-10 sm:px-8 lg:pt-20">
        <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
          Flyparken
        </p>
        <h1 className="mt-5 max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
          Flyparken på Hokksund
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[#4f5a54]">
          Sanntidsstatus for flyene våre, hentet direkte fra MyWebLog. Fra
          seilfly og sportsfly til motorfly – her ser du hva som er klart til å
          fly.
        </p>

        <div className="relative mt-10 aspect-[16/7] overflow-hidden rounded-lg bg-[#d8d4c9] sm:aspect-[24/9]">
          <Image
            src="/flypark-header.jpg"
            alt="Flyparken til Drammen Flyklubb"
            fill
            priority
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      {fleet && fleet.total > 0 && (
        <section className="border-y border-black/10 bg-white/55">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-10 gap-y-5 px-5 py-6 sm:px-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                Fly totalt
              </p>
              <p className="mt-1 text-2xl font-semibold">{fleet.total}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {STATUS_ORDER.map((status) => (
                <div
                  key={status}
                  className="flex items-center gap-2.5 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm font-semibold"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${STATUS_CONFIG[status].dot}`}
                  />
                  <span>{STATUS_CONFIG[status].label}</span>
                  <span className="text-[#6f7d72]">{fleet.counts[status]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {!fleet ? (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="rounded-lg border border-black/10 bg-white/70 p-8 text-center">
            <h2 className="text-2xl font-semibold">
              Får ikke kontakt med MyWebLog
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[#4f5a54]">
              Vi klarte ikke å hente flystatusen akkurat nå. Prøv igjen om litt.
            </p>
          </div>
        </section>
      ) : fleet.total === 0 ? (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <p className="text-center text-[#4f5a54]">
            Ingen fly er tilgjengelige akkurat nå.
          </p>
        </section>
      ) : (
        SECTION_META.map((meta) => {
          const aircraft = fleet.sections[meta.key];
          if (!aircraft.length) return null;

          return (
            <section
              key={meta.key}
              className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
                    {aircraft.length} fly
                  </p>
                  <h2 className="mt-3 text-4xl leading-tight font-semibold sm:text-5xl">
                    {meta.title}
                  </h2>
                  <p className="mt-4 leading-7 text-[#4f5a54]">{meta.text}</p>
                </div>
                <Link
                  href={meta.href}
                  className="w-fit rounded-full border border-[#13251f]/20 px-6 py-3 text-sm font-semibold transition hover:border-[#13251f]/50"
                >
                  Mer om {meta.title.toLowerCase()}
                </Link>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {aircraft.map((plane) => (
                  <AircraftCard
                    key={plane.id}
                    registration={plane.registration}
                    status={plane.status}
                  />
                ))}
              </div>
            </section>
          );
        })
      )}
    </main>
  );
}
