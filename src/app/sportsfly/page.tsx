import Image from "next/image";

import { DataCard } from "@/app/_components/data-card";
import { SiteHeader } from "@/app/_components/site-header";
import { TrainingContactBanner } from "@/app/_components/training-contact-banner";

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
    href: "https://enhs.no/wp-content/uploads/2026/05/Drammen-Flyklubb-LN-YDM-forsikringspolise-kasko-12-mnd.-fra-13.-mai-2026.pdf",
  },
  {
    title: "Flygetillatelse",
    meta: "Sport · 2026-05-05",
    description: "LN-YDM; Permit to fly",
    href: "https://enhs.no/wp-content/uploads/2026/05/LN-YDM-2026-05-05-142609-flygetillatelse.pdf",
  },
  {
    title: "Tillatelse til bruk av radioutstyr i luftfartøy",
    meta: "Sport · 2018-05-07",
    description: "LN-YDM; Aircraft Radio License",
    href: "https://enhs.no/wp-content/uploads/2025/06/LNYDM_AircraftRadioLicense.pdf",
  },
  {
    title: "Vekt og balanse 472 kg",
    meta: "Sport · 2025-Sept",
    description: "LN-YDM; Weight & Balance No PAX. 472K",
    href: "https://enhs.no/wp-content/uploads/2025/09/202509_WB_LNYDM_NoPax.pdf",
  },
  {
    title: "Vekt og balanse med passasjerer",
    meta: "Sport · 2025-Sept",
    description: "LN-YDM; Weight & Balance With PAX",
    href: "https://enhs.no/wp-content/uploads/2025/09/202509_WB_LNYDM_WithPax.pdf",
  },
  {
    title: "W&B Excel",
    meta: "Sport · 2025-Sept",
    description: "LN-YDM; Vekt & Balanse Excel kalkulator",
    href: "https://enhs.no/202509_wb_lnydm_prot_v1/",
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

      <TrainingContactBanner
        group="sportsfly"
        name="Vegard Halden"
        email="skolesjef.sportsfly@drammenflyklubb.no"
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

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-24">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Opplæring og priser
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            Demotur, elevstart og timepris etter avtale.
          </h2>
          <p className="mt-6 leading-7 text-[#4f5a54]">
            Sportsflygruppen oppgir at flyet brukes med en timepris som dekker
            alle utgifter inkludert fuel. Ta kontakt for gjeldende priser,
            demotur eller påmelding som elevkandidat.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <DataCard label="Pris" value="Kontakt gruppa" />
          <DataCard label="Demotur" value="Avtales med skolesjef" />
          <DataCard label="Elevstart" value="Kontakt skolesjef" />
          <DataCard label="Sikkerhet" value="NLF sportsfly" />
        </div>
      </section>

      <section
        id="dokumenter"
        className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
                Dokumenter Sportsfly
              </p>
              <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
                Dokumenter for LN-YDM og sportsflydrift.
              </h2>
            </div>
            <a
              href="https://enhs.no/home/sportdok/"
              target="_blank"
              rel="noreferrer"
              className="w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#13251f] transition hover:bg-[#f0e8dc]"
            >
              Åpne dokumentoversikt
            </a>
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

      <section className="bg-white/55 px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Klar for sportsflyging?
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Ta kontakt for demotur eller elevstart.
            </h2>
          </div>
          <a
            href="mailto:skolesjef.sportsfly@drammenflyklubb.no"
            className="w-fit rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
          >
            Kontakt skolesjef
          </a>
        </div>
      </section>
    </main>
  );
}
