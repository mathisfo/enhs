import Image from "next/image";

import { SiteHeader } from "@/app/_components/site-header";

const quickFacts = [
  { label: "ICAO", value: "ENHS" },
  { label: "Flyplass", value: "Hokksund flyplass" },
  { label: "Høyde", value: "9 m / 30 ft" },
  { label: "Bruk", value: "VFR dagslys" },
];

const runwayData = [
  { label: "Baneretninger", value: "RWY 10 / RWY 28" },
  { label: "Lengde", value: "630 m" },
  { label: "Bredde", value: "30 m" },
  { label: "TORA", value: "600 m" },
  { label: "LDA", value: "570 m" },
  { label: "Overflate", value: "Gress, noe ujevn" },
  { label: "Belysning", value: "Ingen" },
  { label: "MTOW", value: "2 000 kg" },
];

const operatingData = [
  { label: "Status", value: "Godkjent av Luftfartstilsynet" },
  { label: "PPR", value: "Forhåndstillatelse nødvendig før bruk" },
  {
    label: "Operasjonell status",
    value: "Åpen med advarsel / open with caution",
  },
  { label: "Radio", value: "122.175 MHz, Hokksund Traffic" },
  { label: "Ny frekvens fra 31.12.2025", value: "122.860 MHz, 8.33 kHz" },
  { label: "Fuel", value: "UL91 og Mogas 98 etter avtale" },
  { label: "Landingsavgift", value: "NOK 100 inkl. 24 t parkering" },
  { label: "Betaling", value: "Konto 1638 08 74095, merk med flyregistrering" },
];

const contacts = [
  {
    role: "Flyplassjef",
    name: "Per Olav Håre",
    detail: "flyplassjef@drammenflyklubb.no",
    href: "mailto:flyplassjef@drammenflyklubb.no",
  },
  {
    role: "Ass. flyplassjef",
    name: "Espen Kjæmperud",
    detail: "+47 917 80 313",
    href: "tel:+4791780313",
  },
  {
    role: "Fuelansvarlig",
    name: "Per Arne Enger",
    detail: "+47 993 72 060",
    href: "tel:+4799372060",
  },
];

const closures = [
  "1. juledag",
  "17. mai",
  "Første søndag i mai, juni, juli og august",
];

const documents = [
  "Generelle bestemmelser for bruk av Hokksund flyplass",
  "Flyplasskart og instrukser for plassforhold, orden og sikkerhet",
  "Instruks for motorflyging fra Hokksund",
  "Instruks for seilflyging fra ENHS",
  "Instrukser for akroflyging, briefing, bakkesjefer og logger",
];

function DataCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-black/10 bg-white/65 p-4">
      <p className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
        {label}
      </p>
      <p className="mt-2 text-lg leading-6 font-semibold text-[#19201d]">
        {value}
      </p>
    </div>
  );
}

export default function AirportPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            For piloter
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Flyplassen
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Hokksund flyplass ligger parallelt med E134 ved Hokksund og brukes
            til klubbflyging, opplæring og besøkende VFR-trafikk i dagslys.
            Siden plassen har seilfly-, motorfly- og sportsflyaktivitet må
            besøkende piloter planlegge godt og innhente PPR før bruk.
          </p>
        </div>
      </section>

      <section className="border-y border-black/10 bg-white/55">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-black/10 px-5 sm:grid-cols-4 sm:divide-y-0 sm:px-8">
          {quickFacts.map((fact) => (
            <div key={fact.label} className="py-7 text-center sm:py-10">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                {fact.label}
              </p>
              <p className="mt-2 text-2xl font-semibold sm:text-3xl">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-20">
        <div className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Viktig før ankomst
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            PPR er påkrevd, og plassen er åpen med advarsel.
          </h2>
          <p className="mt-5 leading-7 text-white/75">
            Intensjoner og landingsrunde meldes blindt på Hokksund Traffic.
            Flyplassen kan ha høy aktivitet med både motorfly og seilflyging.
          </p>
          <a
            href="https://enhs.no/home/flyplassen/"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#13251f] transition hover:bg-[#f0e8dc]"
          >
            Se gjeldende PPR-info
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {operatingData.map((item) => (
            <DataCard key={item.label} label={item.label} value={item.value} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
                  Flyplassdata
                </p>
                <h2 className="mt-3 text-3xl leading-tight font-semibold sm:text-4xl">
                  Rullebane og operative begrensninger
                </h2>
              </div>
              <p className="text-sm leading-6 text-[#4f5a54]">
                Sikkerhetsområde: 25 m på hver side av senterlinjen, total
                lengde 680 m.
              </p>
            </div>

            <div className="mt-8 rounded-lg bg-[#13251f] p-5 text-white">
              <div className="flex items-center justify-between gap-4 text-sm font-semibold text-white/65">
                <span>RWY 10</span>
                <span>Gressbane</span>
                <span>RWY 28</span>
              </div>
              <div className="mt-4 grid h-16 grid-cols-[1fr_auto_1fr] items-center overflow-hidden rounded-md border border-white/15 bg-white/10">
                <div className="h-px bg-white/45" />
                <div className="px-4 text-center text-lg font-semibold tracking-[0.2em]">
                  630 M
                </div>
                <div className="h-px bg-white/45" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-white/45">TORA</p>
                  <p className="font-semibold">600 m</p>
                </div>
                <div>
                  <p className="text-white/45">LDA</p>
                  <p className="font-semibold">570 m</p>
                </div>
                <div>
                  <p className="text-white/45">Bredde</p>
                  <p className="font-semibold">30 m</p>
                </div>
                <div>
                  <p className="text-white/45">Belysning</p>
                  <p className="font-semibold">Ingen</p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {runwayData.map((item) => (
                <DataCard
                  key={item.label}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
              <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
                Kontakt
              </p>
              <div className="mt-5 space-y-4">
                {contacts.map((contact) => (
                  <div
                    key={contact.role}
                    className="border-t border-black/10 pt-4 first:border-t-0 first:pt-0"
                  >
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
                      {contact.role}
                    </p>
                    <p className="mt-1 text-lg font-semibold">{contact.name}</p>
                    <a
                      href={contact.href}
                      className="text-sm text-[#4f5a54] underline-offset-4 hover:underline"
                    >
                      {contact.detail}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
              <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
                Stengt
              </p>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-[#4f5a54]">
                {closures.map((closure) => (
                  <li key={closure} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                    <span>{closure}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Kart og prosedyrer
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Bruk kartene før du planlegger inn- og utflyging.
            </h2>
            <p className="mt-5 leading-7 text-white/70">
              Approach, holding og støyreduserende prosedyrer gjelder for ENHS.
              Vindpølse fullt utstrakt tilsvarer omtrent 15 kt.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <a
              href="https://enhs.no/wp-content/uploads/2021/03/202103_ENHS_Skydemon.jpg"
              target="_blank"
              rel="noreferrer"
              className="group overflow-hidden rounded-lg border border-white/12 bg-white/[0.04]"
            >
              <div className="relative min-h-[260px]">
                <Image
                  src="https://enhs.no/wp-content/uploads/2021/03/202103_ENHS_Skydemon.jpg"
                  alt="Skydemon-kart for ENHS"
                  fill
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="object-cover transition group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5">
                <p className="font-semibold">Skydemon-kart</p>
                <p className="mt-2 text-sm text-white/65">
                  Åpne kart i ny fane
                </p>
              </div>
            </a>

            <a
              href="https://enhs.no/wp-content/uploads/2020/05/innflygingskart20130425.jpg"
              target="_blank"
              rel="noreferrer"
              className="group overflow-hidden rounded-lg border border-white/12 bg-white/[0.04]"
            >
              <div className="relative min-h-[260px]">
                <Image
                  src="https://enhs.no/wp-content/uploads/2020/05/innflygingskart20130425.jpg"
                  alt="Innflygingskart for Hokksund flyplass"
                  fill
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="object-cover transition group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5">
                <p className="font-semibold">Innflygingskart</p>
                <p className="mt-2 text-sm text-white/65">
                  Åpne kart i ny fane
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Instrukser og dokumenter
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            Sjekk alltid siste gjeldende dokument før flyging.
          </h2>
        </div>
        <div className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
          <ul className="space-y-4 text-[#4f5a54]">
            {documents.map((document) => (
              <li key={document} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                <span>{document}</span>
              </li>
            ))}
          </ul>
          <a
            href="https://enhs.no/home/flyplassen/"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
          >
            Se full dokumentliste
          </a>
        </div>
      </section>
    </main>
  );
}
