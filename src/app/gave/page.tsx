import Image from "next/image";
import Link from "next/link";

import {
  FrequentlyAskedQuestions,
  type FrequentlyAskedQuestion,
} from "@/app/_components/frequently-asked-questions";
import { SiteHeader } from "@/app/_components/site-header";

const GLIDER_GROUP_EMAIL = "seilfly.drammenflyklubb@gmail.com";
const POWERED_AIRCRAFT_GROUP_EMAIL = "leder.motor@drammenflyklubb.no";
const POWERED_AIRCRAFT_INSTRUCTOR_PHONE = "+47 977 87 622";
const POWERED_AIRCRAFT_INSTRUCTOR_PHONE_HREF = "tel:+4797787622";

const giftOptions = [
  {
    title: "Opplevelsestur med seilfly",
    eyebrow: "Direkte hos Drammen Flyklubb",
    price: "Fra 2 000 kr",
    duration: "Ca. 20 minutter i luften",
    image: "/dw-i-lufta.jpg",
    alt: "Seilfly fra Drammen Flyklubb i luften",
    description:
      "En rolig og luftig opplevelse der mottakeren får se Hokksund fra luften sammen med en erfaren instruktør. Underveis kan man få prøve å styre seilflyet selv.",
    details: [
      "Standard opplevelsestur: NOK 2 000",
      "Akrobatikktur: NOK 4 000",
      "Kjøp gavekort uten fast dato med Vipps, og skriv det ut selv",
      "Gavekortet er gyldig i ett år",
      "Tilpasses etter vær, kapasitet og ønsker",
    ],
    href: "/booking/gavekort",
    cta: "Kjøp gavekort",
    secondaryHref: "/gave/seilfly/opplevelsestur",
    secondaryCta: "Les om seilflytur",
    external: false,
  },
  {
    title: "Flyleksjon og pilot for en dag",
    eyebrow: "Motorfly – direkte eller via YouWish",
    price: "Fra 2 399 kr",
    duration: "35 eller 60 minutter",
    image: "/ln-dfm.jpg",
    alt: "Hangar ved Hokksund flyplass",
    description:
      "En introduksjon til motorfly der gavemottakeren får briefing, flytur og mulighet til å kjenne på pilotrollen sammen med erfaren pilot.",
    details: [
      "35 minutter: NOK 2 399 · 60 minutter: NOK 3 000",
      "For én person, fra 18 år",
      "Gjennomføres når vær og drift tillater det",
      "Digitalt gavekort kan leveres raskt via YouWish, eller bestill direkte hos Motorgruppa",
    ],
    href: "https://youwish.no/opplevelser/provefly-et-motorfly",
    cta: "Kjøp motorflygave",
    external: true,
  },
];

const giftQuestions: FrequentlyAskedQuestion[] = [
  {
    question: "Kan jeg kjøpe gavekort på seilflytur uten å velge dato?",
    answer: (
      <>
        Ja.{" "}
        <Link
          href="/booking/gavekort"
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          Kjøp gavekortet her
        </Link>{" "}
        og betal med Vipps. Beløpet trekkes med en gang, og du får gavekortet på
        e-post. Det kan skrives ut og gis bort. Mottakeren tar kontakt med
        Seilflygruppa på{" "}
        <a
          href={`mailto:${GLIDER_GROUP_EMAIL}`}
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          {GLIDER_GROUP_EMAIL}
        </a>{" "}
        og oppgir gavekortnummeret for å avtale tidspunkt.
      </>
    ),
  },
  {
    question: "Hvor lenge er gavekortet gyldig?",
    answer:
      "Gavekortet for seilflytur er gyldig i ett år fra kjøpsdatoen, og datoen står på gavekortet. Da rekker mottakeren en hel flysesong, uansett når på året gavekortet er kjøpt.",
  },
  {
    question: "Når på året kan gavekortet brukes?",
    answer:
      "Klubben har aktivitet hele året, men på grunn av været flyr vi klart mest fra slutten av april og ut september/oktober. Om vinteren er været ofte for dårlig til å fly. Seilflygruppa flyr vanligvis onsdag ettermiddag og i helgene.",
  },
  {
    question: "Kan mottakeren bytte fra standardtur til akrobatikk?",
    answer:
      "Ja. Gi beskjed på forhånd, fordi ikke alle instruktører flyr akrobatikk. Mellomlegget på 2 000 kr betales på samme måte som gavekortet.",
  },
  {
    question:
      "Jeg har fått gavekort fra YouWish («Flyleksjon og pilot for en dag»). Hvordan bestiller jeg tid?",
    answer: (
      <>
        Send verdibevisnummeret fra gavekortet til Motorgruppa på{" "}
        <a
          href={`mailto:${POWERED_AIRCRAFT_GROUP_EMAIL}`}
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          {POWERED_AIRCRAFT_GROUP_EMAIL}
        </a>
        , sammen med telefonnummeret ditt og dager som passer. Piloten tar
        kontakt for å avtale tidspunkt. Du kan også ringe instruktør Mahmood
        Akbar på{" "}
        <a
          href={POWERED_AIRCRAFT_INSTRUCTOR_PHONE_HREF}
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          {POWERED_AIRCRAFT_INSTRUCTOR_PHONE}
        </a>
        . YouWish-opplevelsen kan ikke bookes i seilflyets bookingkalender.
        Avtalt tidspunkt er væravhengig, så sett av litt fleksibilitet.
      </>
    ),
  },
  {
    question: "Kan jeg kjøpe motorflytur direkte hos dere uten YouWish?",
    answer: (
      <>
        Ja. En tur med instruktør i Cessna 172 koster 2 399 kr for 35 minutter
        og 3 000 kr for 60 minutter, og mottakeren får prøve å fly selv. Ta
        kontakt med Motorgruppa på{" "}
        <a
          href={`mailto:${POWERED_AIRCRAFT_GROUP_EMAIL}`}
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          {POWERED_AIRCRAFT_GROUP_EMAIL}
        </a>
        .
      </>
    ),
  },
  {
    question: "Hvor gammel må man være?",
    answer: (
      <>
        Motorflyturen har samme vilkår som hos YouWish og er for deltakere fra
        18 år. For barn og unge som vil prøve flyging, anbefaler vi en{" "}
        <Link
          href="/seilfly#priser"
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          introduksjonstur
        </Link>{" "}
        (400 kr for ungdom), der de er med på hele flydagen. Alle under 18 år
        trenger samtykke fra foresatte.
      </>
    ),
  },
];

const steps = [
  "Velg om gaven skal være seilfly, akrobatikk eller motorfly.",
  "Kjøp eller ta kontakt, avhengig av hvilken opplevelse du velger.",
  "Mottakeren avtaler tidspunkt når vær, kapasitet og sesong passer.",
];

export default function GiftPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Opplevelsesgave
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Gi en flytur i gave
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            En flytur er en gave som ikke blir liggende i en skuff. Hos Drammen
            Flyklubb kan du gi bort alt fra en stille seilflytur over Hokksund
            til en motorflyopplevelse der mottakeren får kjenne på pilotdrømmen.
          </p>
          <p className="mt-4 text-lg leading-8 text-[#4f5a54]">
            Seilflyturen kjøper du som gavekort uten fast dato: betal med Vipps,
            skriv ut gavekortet og gi det bort. Mottakeren avtaler tidspunkt med
            oss.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <Link
              href="/booking/gavekort"
              className="rounded-full bg-[#c55f3b] px-6 py-3 text-white transition hover:bg-[#ab5032]"
            >
              Kjøp gavekort på seilflytur
            </Link>
            <a
              href="#opplevelser"
              className="rounded-full bg-[#13251f] px-6 py-3 text-white transition hover:bg-[#273a33]"
            >
              Se gavene
            </a>
            <a
              href="mailto:post@enhs.no"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Spør oss
            </a>
          </div>
        </div>
      </section>

      <section
        id="opplevelser"
        className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {giftOptions.map((option) => (
            <article
              key={option.title}
              className="overflow-hidden rounded-lg border border-black/10 bg-white/70 shadow-sm"
            >
              <div className="relative min-h-[290px] bg-[#d8d4c9] sm:min-h-[360px]">
                <Image
                  src={option.image}
                  alt={option.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                  {option.eyebrow}
                </p>
                <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
                  {option.title}
                </h2>
                <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-[#19201d]">
                  <span className="rounded-full bg-[#f0e8dc] px-4 py-2">
                    {option.price}
                  </span>
                  <span className="rounded-full bg-[#f0e8dc] px-4 py-2">
                    {option.duration}
                  </span>
                </div>
                <p className="mt-6 text-base leading-7 text-[#4f5a54]">
                  {option.description}
                </p>
                <ul className="mt-6 space-y-3 text-sm leading-6 text-[#4f5a54]">
                  {option.details.map((detail) => (
                    <li key={detail} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href={option.href}
                    target={option.external ? "_blank" : undefined}
                    rel={option.external ? "noreferrer" : undefined}
                    className="inline-flex rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
                  >
                    {option.cta}
                  </a>
                  {"secondaryHref" in option && option.secondaryHref && (
                    <Link
                      href={option.secondaryHref}
                      className="inline-flex rounded-full border border-[#13251f]/20 px-6 py-3 text-sm font-semibold text-[#19201d] transition hover:border-[#13251f]/50"
                    >
                      {option.secondaryCta}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <FrequentlyAskedQuestions
        heading="Gavekort, sesong og bestilling."
        intro="Svar på det vi oftest får spørsmål om fra dere som vil gi bort en flytur, eller som har fått en i gave."
        questions={giftQuestions}
      />

      <footer className="border-t border-black/10 bg-white/55 px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Usikker på hva som passer?
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Vi hjelper deg å velge riktig flytur.
            </h2>
          </div>
          <a
            href="mailto:post@enhs.no"
            className="w-fit rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
          >
            Kontakt klubben
          </a>
        </div>
      </footer>
    </main>
  );
}
