import Image from "next/image";
import Link from "next/link";

import { DataCard } from "@/app/_components/data-card";
import {
  FrequentlyAskedQuestions,
  type FrequentlyAskedQuestion,
} from "@/app/_components/frequently-asked-questions";
import { PriceTable } from "@/app/_components/price-table";
import { SiteHeader } from "@/app/_components/site-header";
import { TrainingContactBanner } from "@/app/_components/training-contact-banner";
import { SeilflyNewsFeed } from "@/app/seilfly/_components/news-feed-paginated";

const highlights: { label: string; value: string; note?: string }[] = [
  { label: "Briefing lørdag", value: "09:30", note: "Oppmøte 09:00" },
  { label: "Briefing søndag", value: "11:00", note: "Oppmøte og briefing" },
  { label: "Briefing onsdag", value: "17:00" },
  {
    label: "Organisert opplæring",
    value: "Normalt fra 13 år",
    note: "Ingen nedre aldersgrense",
  },
];

const activityCards = [
  {
    title: "Seilflyaktivitet",
    text: "Seilflyging er en lavterskel og sosial måte å lære flyging på. Du møter på Hokksund flyplass, bidrar på bakken og får strukturert trening sammen med instruktører og klubbmedlemmer.",
  },
  {
    title: "Seilflyskolen",
    text: "Seilflygruppa arrangerer teorikurs, praktisk opplæring og trening frem mot flygebevis. Opplæringen foregår løpende når du flyr, og progresjon og fremdrift tilpasses deg individuelt. Du kan starte når som helst og ta ting i ditt eget tempo – du er ikke avhengig av å følge en klasse, gruppe eller et fast opplegg med forpliktende oppmøter. Instruktørene bidrar på dugnad og hjelper deg å bygge gode vaner fra første dag.",
  },
  {
    title: "Tilgjengelig flyging og opplæring",
    text: "Klubben tilbyr også flyging og opplæring for rullestolbrukere – både introduksjonsturer, opplevelsesturer og opplæring. Vi har universelt utformet klubbhus og skolefly med håndbetjening for funksjoner som vanligvis styres med bena.",
  },
];

const preparationSteps = [
  "Meld deg på i MyWebLog i god tid før flyging, slik at klubben kan planlegge behovet for personell. Book 30 minutter og skriv i kommentaren hvordan du vil fly og eventuelle behov eller planer.",
  "Møt senest til briefing i klubbhuset, helst tidligere for klargjøring av fly.",
  "Bidra med bakketjeneste gjennom dagen, inkludert line, logg, vinge og henting av fly. Nødvendig opplæring gis.",
  "Alle som flyr forventes å hjelpe til med nedrigging og innrydding etter flyging.",
];

const safetyRules = [
  "Ikke gå ut på landingsbanen uten tydelig tillatelse eller instruks fra kyndig personell.",
  "Hold god avstand til propeller. Må du passere motorfly, gå bak ved halen.",
  "Håndter flyene forsiktig og få kyndig hjelp før du flytter eller berører utsatte deler.",
];

const contactPeople = [
  { role: "Leder", name: "Fredrik Øystese" },
  {
    role: "Nestleder",
    name: "Mats Holen",
    detail: "+47 907 37 210",
    href: "tel:+4790737210",
  },
  { role: "Slepsjef", name: "Vegard Halden" },
  { role: "Acrosjef", name: "Vegard Halden" },
  {
    role: "Kontakt oss",
    name: "Seilflygruppa",
    detail: "seilfly.drammenflyklubb@gmail.com",
    href: "mailto:seilfly.drammenflyklubb@gmail.com",
  },
  {
    role: "Skolesjef",
    name: "Jon Vedum",
    detail: "skolesjef.seil@drammenflyklubb.no",
    href: "mailto:skolesjef.seil@drammenflyklubb.no",
  },
];

const priceGroups = [
  {
    title: "Introduksjon og opplevelser",
    rows: [
      {
        activity: "Introduksjonstur voksen",
        price: "800 kr",
        note: "Slepehøyde 800 m, du får fly selv. Det flys ikke akrobatikk. Deltagelse på briefing og bakkearbeidet gjennom dagen er inkludert.",
      },
      {
        activity: "Introduksjonstur ungdom t.o.m. 25 år / HC / militær",
        price: "400 kr",
      },
      {
        activity: "Opplevelsestur",
        price: "2 000 kr",
        note: "Slepehøyde 800 m. Det flys ikke akrobatikk.",
      },
      {
        activity: "Opplevelsestur med akrobatikk",
        price: "4 000 kr",
        note: "Slepehøyde 1300 m.",
      },
    ],
  },
  {
    title: "Flyging og slep",
    rows: [
      {
        activity: "Slep / 100 m",
        price: "70 kr",
        note: "Ordinær slepepris DFK.",
      },
      {
        activity: "Acrokurs slep fastpris 1300 meter",
        price: "550 kr",
        note: "Rett opp, rett ned, kun acro. Kun elever på acrokurs i ukedagene, ikke egentrening.",
      },
      {
        activity: "Flyleie per time uten årskort",
        price: "900 kr",
      },
    ],
  },
  {
    title: "Årskort",
    rows: [
      { activity: "Årskort", price: "6 000 kr" },
      {
        activity: "Årskort ungdom t.o.m. 25 år, student eller vernepliktige",
        price: "3 000 kr",
      },
    ],
  },
];

const GLIDER_GROUP_EMAIL = "seilfly.drammenflyklubb@gmail.com";

const gettingStartedQuestions: FrequentlyAskedQuestion[] = [
  {
    question: "Hvordan avtaler jeg en introduksjonstur?",
    answer: (
      <>
        Send en e-post til{" "}
        <a
          href={`mailto:${GLIDER_GROUP_EMAIL}`}
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          {GLIDER_GROUP_EMAIL}
        </a>{" "}
        og si hvilken dag du vil komme, så gir vi beskjed til instruktørene som
        har ansvaret den dagen. Introturer kan tas alle dager vi har aktivitet,
        vanligvis onsdag ettermiddag og i helgene i sesongen. Introduksjonsturen
        bookes ikke i bookingkalenderen – den er for opplevelsesturer.
      </>
    ),
  },
  {
    question: "Hva er forskjellen på introduksjonstur og opplevelsestur?",
    answer:
      "Introduksjonsturen er for deg som vil teste seilflyging som sport, med tanke på opplæring og sertifikat. Du er med på hele flydagen – briefing, klargjøring av fly, bakkearbeid og nedrigg – og blir kjent med elevene og instruktørene. Opplevelsesturen er en ren passasjertur, ofte gitt som gave, der du møter opp til avtalt tid.",
  },
  {
    question: "Hvor mange introduksjonsturer kan jeg ta?",
    answer:
      "Du kan ta inntil fem introduksjonsturer, gjerne flere på samme dag. Etter det må du melde deg inn i klubben for å fortsette.",
  },
  {
    question: "Kan barn og ungdom begynne?",
    answer:
      "Ja. Organisert opplæring starter normalt fra 13 år, og du kan fly solo fra fylte 14 år. Ungdom til og med 25 år betaler 400 kr for introduksjonstur og har rabattert årskort. Foresatte må samtykke, og det fungerer ofte best at de er med første gang.",
  },
  {
    question: "Når starter neste kurs?",
    answer:
      "Seilflyskolen har ingen faste kursstarter. Opplæringen skjer løpende når du flyr, så du kan begynne når som helst i sesongen, som vanligvis varer fra mai til oktober. Ta kontakt med skolesjefen for en prat om oppstart.",
  },
  {
    question: "Hvordan melder jeg meg inn i klubben?",
    answer: (
      <>
        Innmelding gjøres på{" "}
        <a
          href="https://www.minidrett.no"
          target="_blank"
          rel="noreferrer"
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          minidrett.no
        </a>{" "}
        – søk opp Drammen Flyklubb. Ta gjerne kontakt med skolesjefen samtidig,
        så hjelper vi deg videre.
      </>
    ),
  },
];

export default function GlidingPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Seilfly
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Seilflyging på Hokksund
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Seilflyging er en aktivitet for alle. Du trenger ingen spesielle
            egenskaper for å begynne, bare nysgjerrighet, jevnlig trening og
            lyst til å bidra i klubbmiljøet på bakken og i luften.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <a
              href="#priser"
              className="rounded-full bg-[#13251f] px-6 py-3 text-white transition hover:bg-[#273a33]"
            >
              Se priser
            </a>
            <a
              href="#kontakt-seilfly"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Kontakt Seilflygruppa
            </a>
            <Link
              href="/booking"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Book opplevelsestur
            </Link>
            <Link
              href="/booking/gavekort"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Kjøp gavekort
            </Link>
          </div>
        </div>
      </section>

      <section
        id="nyheter"
        className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Siste nytt
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Nyheter fra seilflygruppa.
            </h2>
          </div>
          <Link
            href="/seilfly/nyheter"
            className="w-fit rounded-full border border-[#13251f]/20 px-6 py-3 text-sm font-semibold transition hover:border-[#13251f]/50"
          >
            Se alle nyheter
          </Link>
        </div>

        <div className="mt-10">
          <SeilflyNewsFeed />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:pb-24">
        <div className="relative min-h-[420px] overflow-hidden rounded-lg bg-[#d8d4c9] shadow-sm lg:min-h-[540px]">
          <Image
            src="/dw-i-lufta.jpg"
            alt="Seilfly i luften ved Drammen Flyklubb"
            fill
            priority
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover"
          />
        </div>
        <div
          id="kontakt-seilfly"
          className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8"
        >
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Kontakt Seilflygruppa
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            Kontakt seilflygruppa
          </h2>
          <div className="mt-6 grid gap-4">
            {contactPeople.map((contact) => (
              <div
                key={`${contact.role}-${contact.name}`}
                className="border-t border-white/12 pt-4 first:border-t-0 first:pt-0"
              >
                <p className="text-xs font-semibold tracking-[0.18em] text-white/45 uppercase">
                  {contact.role}
                </p>
                <p className="mt-1 text-lg font-semibold">{contact.name}</p>
                {contact.detail && contact.href && (
                  <a
                    href={contact.href}
                    className="text-sm text-white/70 underline-offset-4 hover:underline"
                  >
                    {contact.detail}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <TrainingContactBanner
        group="seilfly"
        intro="Seilflyging er den rimeligste veien inn i luftsport, og et godt og mye brukt springbrett videre til andre sertifikater og flytyper."
        name="Jon Vedum"
        email="skolesjef.seil@drammenflyklubb.no"
      />

      <section className="border-y border-black/10 bg-white/55">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-black/10 px-5 sm:grid-cols-4 sm:divide-y-0 sm:px-8">
          {highlights.map((item) => (
            <div key={item.label} className="py-7 text-center sm:py-10">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-semibold sm:text-3xl">
                {item.value}
              </p>
              {item.note && (
                <p className="mt-1 text-sm text-[#4f5a54]">{item.note}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-16 sm:px-8 lg:grid-cols-3 lg:py-24">
        {activityCards.map((card) => (
          <article
            key={card.title}
            className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8"
          >
            <h2 className="text-2xl leading-tight font-semibold">
              {card.title}
            </h2>
            <p className="mt-5 leading-7 text-[#4f5a54]">{card.text}</p>
          </article>
        ))}
      </section>

      <section
        id="priser"
        className="bg-[#1c322a] px-5 py-16 text-white sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
                Prisliste DFK Seil 2026
              </p>
              <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
                Priser strukturert etter aktivitet.
              </h2>
            </div>
            <a
              href="/documents/prisliste-seil-2026.pdf"
              target="_blank"
              rel="noreferrer"
              className="w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#13251f] transition hover:bg-[#f0e8dc]"
            >
              Åpne original PDF
            </a>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {priceGroups.map((group) => (
              <PriceTable
                key={group.title}
                title={group.title}
                rows={group.rows}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-24">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Flydagen
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            Briefing, påmelding og felles bakketjeneste.
          </h2>
          <p className="mt-6 leading-7 text-[#4f5a54]">
            I sesongen, vanligvis mai til oktober, er det obligatorisk å møte
            til briefing om du skal fly. Unntak avtales direkte med ansvarlig
            seilflyleder.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {preparationSteps.map((step, index) => (
            <div
              key={step}
              className="rounded-lg border border-black/10 bg-white/70 p-5"
            >
              <p className="text-sm font-semibold text-[#6f7d72]">
                0{index + 1}
              </p>
              <p className="mt-3 leading-7 text-[#4f5a54]">{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 sm:px-8 lg:grid-cols-[1fr_1fr] lg:pb-24">
        <div className="grid gap-3 sm:grid-cols-2">
          <DataCard label="MyWebLog" value="Meld deg på i god tid" />
          <DataCard
            label="Første sertifikatsteg"
            value="Solo fra fylte 14 år"
          />
          <DataCard label="Instruktører" value="Ca. 15 frivillige" />
          <DataCard
            label="Klubbdrift"
            value="Utelukkende på dugnad"
            description="Bistand med bakketjeneste og annet dugnadsarbeid legges til grunn for deltagelse."
          />
        </div>

        <div className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Sikkerhet på flyplassen
          </p>
          <ul className="mt-6 space-y-4 text-[#4f5a54]">
            {safetyRules.map((rule) => (
              <li key={rule} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FrequentlyAskedQuestions
        heading="Komme i gang med seilfly."
        questions={gettingStartedQuestions}
      />

      <section className="bg-white/55 px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Klar for seilflyging?
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Send en e-post til Seilflygruppa.
            </h2>
          </div>
          <a
            href="mailto:seilfly.drammenflyklubb@gmail.com"
            className="w-fit rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
          >
            Kontakt Seilflygruppa
          </a>
        </div>
      </section>
    </main>
  );
}
