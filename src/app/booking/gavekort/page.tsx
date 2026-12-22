import { type Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import { EXPERIENCES, formatNok } from "@/lib/booking/config";

import { GiftCardForm } from "./_components/gift-card-form";

export const metadata: Metadata = {
  title: "Kjøp gavekort på opplevelsestur med seilfly | Drammen Flyklubb",
  description:
    "Gi bort en opplevelsestur med seilfly uten å velge dato. Betal med Vipps og skriv ut gavekortet selv.",
};

const facts = [
  `Standard ${formatNok(EXPERIENCES.STANDARD.priceOre)} – med akrobatikk ${formatNok(EXPERIENCES.AEROBATIC.priceOre)}`,
  "Gavekort du kan skrive ut, uten utløpsdato",
  "Beløpet trekkes i Vipps med en gang",
  "Mottakeren avtaler tidspunkt med flyklubben",
];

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
            Vet du ikke hvilken dag som passer? Kjøp et gavekort, så får du det
            på e-post og kan skrive det ut og gi det bort. Mottakeren tar
            kontakt med flyklubben og avtaler tidspunkt når det passer.
          </p>
          <ul className="mt-6 grid gap-2 text-sm text-[#4f5a54] sm:grid-cols-2">
            {facts.map((fact) => (
              <li key={fact} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:pb-24">
        <div className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm sm:p-8">
          <GiftCardForm />
        </div>
        <aside className="flex flex-col gap-6 text-sm leading-6 text-[#4f5a54]">
          <div>
            <h2 className="text-base font-semibold text-[#19201d]">
              Vet du allerede dagen?
            </h2>
            <p className="mt-2">
              Da kan du{" "}
              <Link
                href="/booking"
                className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
              >
                booke et tidspunkt direkte i kalenderen
              </Link>
              . Skriv gjerne i kommentarfeltet at turen er en gave.
            </p>
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#19201d]">
              Slik bruker mottakeren gavekortet
            </h2>
            <p className="mt-2">
              Mottakeren tar kontakt med Seilflygruppa på e-post og oppgir
              gavekortnummeret, så avtaler vi et tidspunkt. Vi flyr mest fra
              slutten av april til september/oktober, vanligvis onsdag
              ettermiddag og i helgene.
            </p>
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#19201d]">
              Vær og sikkerhet
            </h2>
            <p className="mt-2">
              Vi flyr bare når forholdene er trygge. Må turen avlyses på grunn
              av vær, finner vi en ny dag sammen med mottakeren. Les mer i{" "}
              <Link
                href="/booking/vilkar#gavekort"
                className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
              >
                vilkårene
              </Link>
              .
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
