import Image from "next/image";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";

const highlights = [
  { value: "1936", label: "Stiftet" },
  { value: "200+", label: "Medlemmer" },
  { value: "7+", label: "Klubbfly" },
];

const activities = [
  "Seilfly",
  "Sportsfly",
  "Motorfly",
  "Prøveturer",
  "Pilotopplæring",
  "Klubbmiljø",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section
        id="top"
        className="mx-auto grid max-w-7xl gap-10 px-5 pt-12 pb-20 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-end lg:pt-20 lg:pb-28"
      >
        <div className="max-w-3xl">
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Hokksund flyplass
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Opplev flygleden i Drammen Flyklubb
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-[#4f5a54]">
            En av landets eldste flyklubber, med et aktivt miljø for seilfly,
            sportsfly og motorfly. Klubben holder til på Hokksund flyplass og
            tar imot nye elever, besøkende og nysgjerrige piloter gjennom hele
            året.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#kontakt"
              className="rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
            >
              Kontakt oss
            </a>
            <Link
              href="/gave"
              className="rounded-full bg-[#c55f3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ab5032]"
            >
              Gi en flytur i gave
            </Link>
            <a
              href="#flyging"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-sm font-semibold text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Se aktivitetene
            </a>
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-lg bg-[#d8d4c9] shadow-sm lg:min-h-[560px]">
          <Image
            src="https://enhs.no/wp-content/uploads/elementor/thumbs/Hangar-oq59jrw3x5twprq33wzr1hmkabk25uot2v8w5tv1u8.jpg"
            alt="Hangar på Hokksund flyplass"
            fill
            priority
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111916]/85 to-transparent p-6 text-white">
            <p className="max-w-md text-sm leading-6 text-white/80">
              Flyplassveien 48, 3302 Hokksund
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-black/10 bg-white/55">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-black/10 px-5 sm:px-8">
          {highlights.map((item) => (
            <div key={item.label} className="py-7 text-center sm:py-10">
              <p className="text-3xl font-semibold sm:text-5xl">{item.value}</p>
              <p className="mt-2 text-xs font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="klubben"
        className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-28"
      >
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Klubben
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            Lang historie, moderne klubbhus og aktivitet året rundt.
          </h2>
        </div>
        <div className="space-y-6 text-lg leading-8 text-[#4f5a54]">
          <p>
            Drammen Flyklubb har rundt 200 medlemmer og et bredt luftsportsmiljø
            på Hokksund flyplass, parallelt med E134. Her gjennomføres
            opplæring, klubbflyging og sosiale aktiviteter gjennom hele
            sesongen.
          </p>
          <p>
            Klubben drifter seilfly, sportsfly og motorfly, i tillegg til
            klassiske fly som er tilgjengelige for medlemmene. Flyplassen har et
            moderne, fullt utstyrt og tilgjengelig klubbhus.
          </p>
        </div>
      </section>

      <section
        id="flyging"
        className="bg-[#13251f] px-5 py-20 text-white sm:px-8 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex max-w-3xl flex-col gap-5">
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Flyglede
            </p>
            <h2 className="text-4xl leading-tight font-semibold sm:text-6xl">
              Lær å fly, bli med på tur eller kom innom for en prat.
            </h2>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity) => (
              <div
                key={activity}
                className="rounded-lg border border-white/12 bg-white/[0.04] p-5 text-lg font-medium"
              >
                {activity}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="opplaering"
        className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28"
      >
        <div className="relative min-h-[360px] overflow-hidden rounded-lg bg-[#ded8cb]">
          <Image
            src="https://enhs.no/wp-content/uploads/elementor/thumbs/Hangar-oq59jrw3x5twprq33wzr1hmkabk25uot2v8w5tv1u8.jpg"
            alt="Klubbmiljø ved Drammen Flyklubb"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-center"
          />
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Opplæring
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            Et inkluderende startsted for nye piloter.
          </h2>
          <p className="mt-6 text-lg leading-8 text-[#4f5a54]">
            Med god beliggenhet i ytterkant av Oslo TMA er Hokksund flyplass et
            praktisk sted for opplæring og klubbflyging. Nye elever og besøkende
            er velkommen til å oppleve miljøet på nært hold.
          </p>
        </div>
      </section>

      <footer
        id="kontakt"
        className="border-t border-black/10 bg-white/55 px-5 py-12 sm:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Kontakt
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Klar for å oppleve flygleden?
            </h2>
            <p className="mt-4 max-w-xl text-[#4f5a54]">
              Drammen Flyklubb, Flyplassveien 48, 3302 Hokksund, Norway
            </p>
          </div>
          <a
            href="mailto:post@enhs.no"
            className="w-fit rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
          >
            Send e-post
          </a>
        </div>
      </footer>
    </main>
  );
}
