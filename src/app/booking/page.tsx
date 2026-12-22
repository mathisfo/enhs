import { type Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import {
  BOOKING_CLOSES_TEXT,
  CUSTOMER_CANCELLATION_LIMIT_HOURS,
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

const facts = [
  `Fra ${formatNok(EXPERIENCES.STANDARD.priceOre)} – med akrobatikk ${formatNok(EXPERIENCES.AEROBATIC.priceOre)}`,
  "Beløpet reserveres i Vipps og trekkes først når turen er gjennomført",
  "Avlyst på grunn av vær? Du får hele beløpet tilbake",
  `Gratis avbestilling inntil ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før`,
];

export default function BookingPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-8 px-5 pt-10 pb-10 sm:px-8 lg:grid-cols-[1fr_1fr] lg:items-end lg:pt-16 lg:pb-14">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Seilfly · Hokksund flyplass
          </p>
          <h1 className="max-w-3xl text-4xl leading-[1.02] font-semibold sm:text-6xl">
            Book opplevelsestur med seilfly
          </h1>
        </div>
        <div className="max-w-2xl">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Velg en dag og et tidspunkt i kalenderen, fyll inn opplysninger om
            passasjeren og betal med Vipps. Turen flys sammen med en erfaren
            instruktør fra Drammen Flyklubb.
          </p>
          <p className="mt-4 rounded-lg bg-[#f0e8dc] px-4 py-3 text-sm leading-6">
            <span className="font-semibold">Skal turen være en gave?</span> Vet
            du ikke dagen ennå, kan du
            <Link
              href="/booking/gavekort"
              className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
            >
              kjøpe et gavekort uten dato
            </Link>
            og skrive det ut selv.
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

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
        <BookingFlow />
      </section>

      <section className="bg-white/55 px-5 py-12 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 text-sm leading-6 text-[#4f5a54] md:grid-cols-3">
          <div>
            <h2 className="text-base font-semibold text-[#19201d]">
              Krav til passasjer
            </h2>
            <p className="mt-2">
              Maks {MAX_PASSENGER_WEIGHT_KG} kg, under ca. 2 meter høy, edru og
              i normalt god fysisk form. Akrobatikk krever i tillegg at kroppen
              tåler større påkjenninger.
            </p>
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#19201d]">
              Vær og sikkerhet
            </h2>
            <p className="mt-2">
              Vi flyr bare når forholdene er trygge. Avlyser vi på grunn av vær,
              får du hele beløpet tilbake og kan booke et nytt tidspunkt.
              {BOOKING_CLOSES_TEXT}
            </p>
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#19201d]">
              Gi bort en tur?
            </h2>
            <p className="mt-2">
              Skriv i kommentarfeltet at turen er en gave. Vet du ikke dagen,
              kan du{" "}
              <Link
                href="/booking/gavekort"
                className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
              >
                kjøpe et gavekort uten dato
              </Link>{" "}
              som du kan skrive ut. Les mer om turene på{" "}
              <Link
                href="/gave/seilfly/opplevelsestur"
                className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
              >
                opplevelsestur med seilfly
              </Link>{" "}
              og i{" "}
              <Link
                href="/booking/vilkar"
                className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
              >
                vilkårene
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
