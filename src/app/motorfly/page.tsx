import Image from "next/image";

import { DataCard } from "@/app/_components/data-card";
import { SiteHeader } from "@/app/_components/site-header";

const highlights = [
  { label: "Skolefly", value: "Cessna 172SP" },
  { label: "Cockpit", value: "Garmin 1000" },
  { label: "Teori", value: "PPL / LAPL" },
];

const activityCards = [
  {
    title: "Motorflyskolen",
    text: "Drammen Flyklubb har en sertifisert og veldrevet flyskole med solid historie, erfarne instruktører og lokal tilknytning til klubben og distriktet.",
  },
  {
    title: "Prøvetime",
    text: "En prøvetime er en uforpliktende og lærerik måte å finne ut om flyging kan være hobby, lidenskap eller yrkesvei. Mange opplever at det gir mersmak.",
  },
  {
    title: "Skolefly",
    text: "Klubbens skolefly er en Cessna 172SP med Garmin 1000 glasscockpit. Flytypen er svært godt egnet til skoleflyging og vanlig klubbflyging.",
  },
];

const theorySteps = [
  "Teorikurs kjøres som støtteundervisning for elever som tar PPL/LAPL-teorien hos Privatfly.no.",
  "Undervisningen gjennomføres vanligvis i vinterhalvåret med start i september eller oktober.",
  "Planen legger opp til teori og eksamen før praktisk flyging starter påfølgende vår.",
  "Fremdriften tilpasses den enkelte elev i samarbeid med skolesjef og instruktører.",
];

const contacts = [
  {
    role: "Leder Motorgruppa",
    name: "Torbjørn Iversen",
    detail: "leder.motor@drammenflyklubb.no",
    href: "mailto:leder.motor@drammenflyklubb.no",
    phone: "+47 957 44 825",
    phoneHref: "tel:+4795744825",
  },
  {
    role: "Skolesjef",
    name: "Oddvar Grøstad",
    detail: "skolesjef.motor@drammenflyklubb.no",
    href: "mailto:skolesjef.motor@drammenflyklubb.no",
    phone: "+47 913 21 237",
    phoneHref: "tel:+4791321237",
  },
  {
    role: "Instruktør",
    name: "Kjell Øpstad",
    phone: "+47 900 47 833",
    phoneHref: "tel:+4790047833",
  },
  {
    role: "Instruktør",
    name: "Mahmood Akbar",
    phone: "+47 977 87 622",
    phoneHref: "tel:+4797787622",
  },
];

const documents = [
  {
    title: "Informasjon om flysertifikat og teorikurs 2026-2027",
    href: "https://enhs.no/wp-content/uploads/2026/04/Informasjon-om-flysertifikat-og-teorikurs-2026-2027-ENHS.pdf",
  },
  {
    title: "Forelesningsplan PPL(A) og LAPL(A) 2026-2027",
    href: "https://enhs.no/wp-content/uploads/2026/04/Forelesningsplan-PPLA-LAPLA-2026-2027-ENHS.pdf",
  },
];

const veteranAircraft = [
  {
    title: "Army Cub LN-ACF",
    text: "1953-modell 90 hk Army Cub, opprinnelig brukt av hærens artilleri. Krever halehjulsutsjekk gjennom flyskolen. Om vinteren kan skiutsjekk tilbys når ski er montert.",
  },
  {
    title: "Meta Sokol LN-BNS",
    text: "Orlican L-40 Meta Sokol fra 1950-tallet med inntrekkbart understell og variabel pitch. Flyet har historie i Drammen Flyklubb tilbake til 1961.",
  },
];

export default function MotorflyPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Motorfly
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Lær å fly motorfly på Hokksund
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Motorflygruppa tilbyr skoleflyging, prøvetimer og klubbflyging fra
            Hokksund flyplass. Gressbanen er godt egnet for opplæring, og
            instruktørene har lang erfaring fra både klubben og distriktet.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <a
              href="#kontakt-motorfly"
              className="rounded-full bg-[#13251f] px-6 py-3 text-white transition hover:bg-[#273a33]"
            >
              Kontakt Motorgruppa
            </a>
            <a
              href="#teori"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Se teorikurs
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:pb-24">
        <div className="relative min-h-[420px] overflow-hidden rounded-lg bg-[#d8d4c9] shadow-sm lg:min-h-[540px]">
          <Image
            src="/ln-dfm.jpg"
            alt="Motorfly ved Drammen Flyklubb"
            fill
            priority
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover"
          />
        </div>
        <div
          id="kontakt-motorfly"
          className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8"
        >
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Kontakt Motorgruppa
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            Ta kontakt for prøvetime, skole eller motorflyspørsmål.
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
                  {contact.detail && contact.href && (
                    <a
                      href={contact.href}
                      className="underline-offset-4 hover:underline"
                    >
                      {contact.detail}
                    </a>
                  )}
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

      <section
        id="teori"
        className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Teorikurs
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Støtteundervisning for PPL(A) og LAPL(A).
            </h2>
            <p className="mt-6 text-lg leading-8 text-white/70">
              Motorflyskolen gir støtteundervisning for elever som tar teorien
              via Privatfly.no. Ta kontakt med skolesjef for mer informasjon.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {theorySteps.map((step, index) => (
              <div
                key={step}
                className="rounded-lg border border-white/12 bg-white/[0.04] p-5"
              >
                <p className="text-sm font-semibold text-white/45">
                  0{index + 1}
                </p>
                <p className="mt-3 leading-7">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-24">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Flyskolen
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            Fra nysgjerrig prøvetime til strukturert opplæring.
          </h2>
          <p className="mt-6 leading-7 text-[#4f5a54]">
            Det er en fordel å være ferdig med teorien og gjerne eksamen før den
            praktiske delen starter, men tempo og progresjon avgjøres sammen med
            den enkelte elev.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <DataCard label="Skolesjef" value="Oddvar Grøstad" />
          <DataCard label="Instruktører" value="Kjell Øpstad / Mahmood Akbar" />
          <DataCard label="Teori" value="Privatfly.no + støtteundervisning" />
          <DataCard label="Praktisk flyging" value="Avtales med instruktør" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
                Dokumenter
              </p>
              <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
                Teorikurs 2026-2027
              </h2>
            </div>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {documents.map((document) => (
              <a
                key={document.href}
                href={document.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-black/10 bg-[#f7f4ee] p-5 transition hover:border-[#13251f]/35"
              >
                <p className="font-semibold">{document.title}</p>
                <p className="mt-2 text-sm text-[#4f5a54]">Åpne PDF</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Andre tilbud
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Veteraner tilknyttet Cub-gruppa.
            </h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {veteranAircraft.map((aircraft) => (
              <article
                key={aircraft.title}
                className="rounded-lg border border-white/12 bg-white/[0.04] p-6"
              >
                <h3 className="text-2xl font-semibold">{aircraft.title}</h3>
                <p className="mt-4 leading-7 text-white/70">{aircraft.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white/55 px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Klar for motorflyging?
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Avtal prøvetime eller snakk med skolesjef.
            </h2>
          </div>
          <a
            href="mailto:skolesjef.motor@drammenflyklubb.no"
            className="w-fit rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
          >
            Kontakt skolesjef
          </a>
        </div>
      </section>
    </main>
  );
}
