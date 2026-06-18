import Image from "next/image";

import { PriceTable } from "@/app/_components/price-table";
import { SiteHeader } from "@/app/_components/site-header";

const highlights = [
  { label: "Flytype", value: "WT9 Dynamic" },
  { label: "Avionikk", value: "Garmin G3X" },
  { label: "Seter", value: "2" },
  { label: "Byggeår", value: "2015" },
];

const activityCards = [
  {
    title: "Norges mest aktive sportsflygruppe",
    text: "Sportsflygruppa er en aktiv gruppe i vekst som ønsker nye elever og piloter velkommen til et moderne og sosialt flymiljø på Hokksund.",
  },
  {
    title: "Moderne sportsflyging",
    text: "Sportsfly har utviklet seg fra enkle mikrofly til komfortable toseters fly med kraftige motorer, avansert avionikk, store fueltanker og oppvarmet cockpit.",
  },
  {
    title: "Rask vei til pilotdrømmen",
    text: "Sportsfly er en effektiv og rimelig vei til å bli pilot, med mulighet for senere overgang til andre klasser med større lastekapasitet og flere passasjerplasser.",
  },
];

const useCases = [
  "Kveldsturer fra Hokksund etter jobb eller skole.",
  "Helgeturer og lengre turer med familie eller nære venner.",
  "Turer til norske flyplasser, inkludert større plasser som Gardermoen når regelverk og planlegging tillater det.",
  "Demotur eller elevstart etter avtale med skolesjef.",
];

const contacts = [
  {
    role: "Leder Sportsflygruppa",
    name: "Mathias Fossum",
    detail: "leder.sportsfly@drammenflyklubb.no",
    href: "mailto:leder.sportsfly@drammenflyklubb.no",
  },
  {
    role: "Teknisk sjef",
    name: "Knut Egil Sundt",
    detail: "kesundt@kestral.no",
    href: "mailto:kesundt@kestral.no",
    phone: "+47 911 76 388",
    phoneHref: "tel:+4791176388",
  },
  {
    role: "Skolesjef",
    name: "Vegard Halden",
    detail: "skolesjef.sportsfly@drammenflyklubb.no",
    href: "mailto:skolesjef.sportsfly@drammenflyklubb.no",
    phone: "+47 932 03 700",
    phoneHref: "tel:+4793203700",
  },
];

const documents = [
  {
    title: "Forsikringspolise",
    meta: "Sport · 2026-05-12",
    description: "LN-YDM; Certificate og insurance (Europe)",
    href: "/documents/ln-ydm-forsikringspolise.pdf",
  },
  {
    title: "Flygetillatelse",
    meta: "Sport · 2026-05-05",
    description: "LN-YDM; Permit to fly",
    href: "/documents/ln-ydm-flygetillatelse.pdf",
  },
  {
    title: "Tillatelse til bruk av radioutstyr i luftfartøy",
    meta: "Sport · 2018-05-07",
    description: "LN-YDM; Aircraft Radio License",
    href: "/documents/ln-ydm-radio-license.pdf",
  },
  {
    title: "Vekt og balanse 472 kg",
    meta: "Sport · 2025-Sept",
    description: "LN-YDM; Weight & Balance No PAX. 472K",
    href: "/documents/ln-ydm-wb-no-pax.pdf",
  },
  {
    title: "Vekt og balanse med passasjerer",
    meta: "Sport · 2025-Sept",
    description: "LN-YDM; Weight & Balance With PAX",
    href: "/documents/ln-ydm-wb-with-pax.pdf",
  },
  {
    title: "W&B Excel",
    meta: "Sport · 2025-Sept",
    description: "LN-YDM; Vekt & Balanse Excel kalkulator",
    href: "/documents/ln-ydm-wb-kalkulator.xlsx",
  },
];

const priceGroups = [
  {
    title: "Flyleie per tachotime",
    rows: [
      { activity: "Medlemspris", price: "1 050 kr" },
      { activity: "Skolepris", price: "1 350 kr" },
      { activity: "Uten årskort", price: "1 480 kr" },
    ],
  },
  {
    title: "Årskort",
    rows: [
      {
        activity: "Årskort",
        price: "6 000 kr",
        note: "Gyldig i alle undergrupper.",
      },
    ],
  },
];

export default function SportsflyPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Sportsfly
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Moderne sportsflyging fra Hokksund
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Drammen Flyklubb har en aktiv sportsflygruppe i vekst. Gruppen flyr
            et topp moderne Aerospool WT9 Dynamic og ønsker nye elever og
            piloter velkommen til et inkluderende miljø.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <a
              href="#kontakt-sportsfly"
              className="rounded-full bg-[#13251f] px-6 py-3 text-white transition hover:bg-[#273a33]"
            >
              Kontakt Sportsflygruppa
            </a>
            <a
              href="#dokumenter"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Se dokumenter
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:pb-24">
        <div className="relative min-h-[420px] overflow-hidden rounded-lg bg-[#d8d4c9] shadow-sm lg:min-h-[540px]">
          <Image
            src="https://enhs.no/wp-content/uploads/2021/03/Foto_2020_KnutEgilSundt_DSC_2120-scaled.jpg"
            alt="Sportsfly fra Drammen Flyklubb"
            fill
            priority
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover"
          />
        </div>
        <div
          id="kontakt-sportsfly"
          className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8"
        >
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Kontakt Sportsflygruppa
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            Spør om demotur, elevstart, teknisk eller praktisk flyging.
          </h2>
          <div className="mt-6 grid gap-4">
            {contacts.map((contact) => (
              <div
                key={`${contact.role}-${contact.name}`}
                className="border-t border-white/12 pt-4 first:border-t-0 first:pt-0"
              >
                <p className="text-xs font-semibold tracking-[0.18em] text-white/45 uppercase">
                  {contact.role}
                </p>
                <p className="mt-1 text-lg font-semibold">{contact.name}</p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/70">
                  <a
                    href={contact.href}
                    className="underline-offset-4 hover:underline"
                  >
                    {contact.detail}
                  </a>
                  {contact.phone && contact.phoneHref && (
                    <a
                      href={contact.phoneHref}
                      className="underline-offset-4 hover:underline"
                    >
                      {contact.phone}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Utdannelse
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            Interessert i å starte utdannelse i sportsfly?
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-white/75">
            Drammen Flyklubb tilbyr egen flyskole for sportsfly fra høsten 2027.
            Mer informasjon om oppstart og påmelding kommer.
          </p>
        </div>
      </section>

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

      <section className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              WT9 Dynamic
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Et effektivt turfly med moderne cockpit.
            </h2>
            <p className="mt-6 text-lg leading-8 text-white/70">
              LN-YDM brukes av klubbens medlemmer til kveldsturer, helgeturer og
              lengre turer. Flyet har doble Garmin G3X-paneler, Garmin
              autopilot, Garmin VHF-radio og innebygget fallskjerm.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {useCases.map((item, index) => (
              <div
                key={item}
                className="rounded-lg border border-white/12 bg-white/[0.04] p-5"
              >
                <p className="text-sm font-semibold text-white/45">
                  0{index + 1}
                </p>
                <p className="mt-3 leading-7">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="priser"
        className="bg-[#1c322a] px-5 py-16 text-white sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Priser sportsfly
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Timepris per tachotime.
            </h2>
            <p className="mt-6 text-lg leading-8 text-white/70">
              Timeprisen gjelder per tachotime. Demotur og elevstart avtales med
              skolesjef.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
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

      <section
        id="dokumenter"
        className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Dokumenter Sportsfly
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Dokumenter for LN-YDM og sportsflydrift.
            </h2>
          </div>

          <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((document) => (
              <a
                key={document.href}
                href={document.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-white/12 bg-white/[0.04] p-5 transition hover:border-white/35"
              >
                <p className="text-xs font-semibold tracking-[0.18em] text-white/45 uppercase">
                  {document.meta}
                </p>
                <h3 className="mt-3 text-xl font-semibold">{document.title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/70">
                  {document.description}
                </p>
                <p className="mt-5 text-sm font-semibold text-white">
                  Åpne dokument
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}
