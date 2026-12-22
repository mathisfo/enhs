import { type Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";

import { GiftCardForm } from "./_components/gift-card-form";

export const metadata: Metadata = {
  title: "Kjøp gavekort på opplevelsestur med seilfly | Drammen Flyklubb",
  description:
    "Gi bort en opplevelsestur med seilfly uten å velge dato. Betal med Vipps og skriv ut gavekortet selv.",
};

export default function GiftCardPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-8 px-5 pt-10 pb-10 sm:px-8 lg:grid-cols-[1fr_1fr] lg:items-end lg:pt-16 lg:pb-14">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Gavekort · Seilfly
          </p>
          <h1 className="max-w-3xl text-4xl leading-[1.02] font-semibold sm:text-6xl">
            Gi bort en opplevelsestur uten fast dato
          </h1>
        </div>
        <div className="max-w-2xl">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Skriv ut gavekortet og gi det bort. Mottakeren avtaler tidspunkt med
            oss. Gyldig i ett år.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:pb-24">
        <div className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm sm:p-8">
          <GiftCardForm />
        </div>
        <aside className="text-sm leading-6 text-[#4f5a54]">
          <h2 className="text-base font-semibold text-[#19201d]">
            Vet du allerede dagen?
          </h2>
          <p className="mt-2">
            <Link
              href="/booking"
              className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
            >
              Book et tidspunkt i kalenderen
            </Link>
            .
          </p>
        </aside>
      </section>
    </main>
  );
}
