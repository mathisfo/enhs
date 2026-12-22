import { type Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import {
  EXPERIENCES,
  formatNok,
  MAX_PASSENGER_WEIGHT_KG,
} from "@/lib/booking/config";

import { BookingFlow } from "./_components/booking-flow";

export const metadata: Metadata = {
  title: "Book opplevelsestur med seilfly | Drammen Flyklubb",
  description:
    "Velg tidspunkt og book en opplevelsestur med seilfly fra Hokksund flyplass. Betal trygt med Vipps.",
};

export default function BookingPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto max-w-7xl px-5 pt-10 pb-10 sm:px-8 lg:pt-16 lg:pb-12">
        <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
          Seilfly · Hokksund flyplass
        </p>
        <h1 className="max-w-3xl text-4xl leading-[1.02] font-semibold sm:text-6xl">
          Book opplevelsestur med seilfly
        </h1>
        <p className="mt-5 text-lg text-[#4f5a54]">
          Fra {formatNok(EXPERIENCES.STANDARD.priceOre)}. Betal med Vipps.
        </p>
      </section>

      <section
        aria-label="Velg hvordan du vil kjøpe"
        className="mx-auto grid max-w-7xl gap-4 px-5 pb-10 sm:px-8 md:grid-cols-2"
      >
        <div className="flex flex-col rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">
            Book et tidspunkt
          </h2>
          <p className="mt-3 leading-7 text-[#4f5a54]">
            Du betaler først når turen er gjennomført.
          </p>
          <a
            href="#kalender"
            className="mt-6 w-fit rounded-full border border-[#13251f]/20 px-6 py-3 text-sm font-semibold transition hover:border-[#13251f]/50"
          >
            Velg tidspunkt
          </a>
        </div>
        <div className="flex flex-col rounded-lg bg-[#13251f] p-6 text-white shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">
            Kjøp gavekort uten dato
          </h2>
          <p className="mt-3 leading-7 text-white/75">
            Skriv det ut og gi det bort. Mottakeren avtaler tidspunkt med oss.
          </p>
          <Link
            href="/booking/gavekort"
            className="mt-6 w-fit rounded-full bg-[#c55f3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ab5032]"
          >
            Kjøp gavekort
          </Link>
        </div>
      </section>

      <section
        id="kalender"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-16 sm:px-8 lg:pb-24"
      >
        <BookingFlow />
        <p className="mt-8 text-sm text-[#4f5a54]">
          Maks {MAX_PASSENGER_WEIGHT_KG} kg per passasjer. Les{" "}
          <Link
            href="/booking/vilkar"
            className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
          >
            vilkårene
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
