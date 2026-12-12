import Image from "next/image";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";

const tourOptions = [
  {
    title: "Standard opplevelsestur",
    price: "NOK 2 000",
    duration: "Ca. 20 minutter i luften",
    description:
      "Du får se Hokksund fra luften og oppleve følelsen av å gli lydløst gjennom luften sammen med en erfaren instruktør.",
    details: [
      "Møt instruktøren på flyplassen før turen.",
      "Du får se flyet og en enkel forklaring av hvordan alt fungerer.",
      "Avgang skjer i slep etter klubbens slepefly fra Hokksund flyplass.",
      "Om du ønsker det kan du få prøve å styre seilflyet under veiledning.",
    ],
  },
  {
    title: "Opplevelsestur med akrobatikk",
    price: "NOK 4 000",
    duration: "Planlegges etter forhold og ønsker",
    description:
      "Denne turen gjennomføres som en standard opplevelsestur, men gir et tydeligere innblikk i hva et seilfly kan gjøre med akrobatiske øvelser.",
    details: [
      "Kan inneholde øvelser som loop, roll eller stall turn.",
      "Du får kjenne G-krefter og mer dynamisk flyging.",
      "Turen kan i stor grad tilpasses dine ønsker i planlegging og underveis.",
      "Krever at kroppen tåler større påkjenninger enn en standard tur.",
    ],
  },
];

const flow = [
  "Velg type tur og et ledig tidspunkt i bookingkalenderen.",
  "Betal med Vipps. Beløpet reserveres, og trekkes først når turen er gjennomført.",
  "Møt opp i god tid på Hokksund flyplass for forberedelser og briefing.",
  "Fly sammen med instruktør og nyt utsikten, opplevelsen og flygleden.",
];

const requirements = [
  "Seilflyene som brukes er ASK-21, et solid toseters glassfiberfly der passasjeren sitter foran og instruktøren bak.",
  "Personer over 2 meter kan få utfordringer med plass i cockpit.",
  "Maks vekt på passasjer er 110 kg.",
  "Det stilles krav til edruelighet og normalt god fysisk form.",
  "Ved akrotur er fysisk form ekstra viktig, fordi kroppen utsettes for større påkjenninger.",
];

export default function GliderExperienceGiftPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Seilflygave
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Opplevelsestur med seilfly
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Gi bort en ekte seilflyopplevelse fra Hokksund flyplass. Mottakeren
            flyr sammen med en av klubbens instruktører og får oppleve utsikten,
            roen og følelsen av å styre et seilfly.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <Link
              href="/booking"
              className="rounded-full bg-[#13251f] px-6 py-3 text-white transition hover:bg-[#273a33]"
            >
              Book opplevelsestur
            </Link>
            <a
              href="mailto:seilfly.drammenflyklubb@gmail.com"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Kontakt Seilflygruppa
            </a>
            <Link
              href="/gave"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Tilbake til gaveoversikt
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-16 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:pb-24">
        <div className="relative min-h-[420px] overflow-hidden rounded-lg bg-[#d8d4c9] shadow-sm lg:min-h-[540px]">
          <Image
            src="/dw-i-lufta.jpg"
            alt="Seilfly fra Drammen Flyklubb i luften"
            fill
            priority
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            Vær og kapasitet
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            Flyturer gjennomføres når forholdene er trygge.
          </h2>
          <p className="mt-5 leading-7 text-white/75">
            Vær, teknisk materiell og instruktørkapasitet påvirker når turer kan
            arrangeres. Blir turen avlyst på grunn av vær, får du hele beløpet
            tilbake. Beregn god tid før oppmøte, og ta gjerne kontakt hvis du er
            usikker på hvilken tur som passer best.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="grid gap-5 lg:grid-cols-2">
          {tourOptions.map((option) => (
            <article
              key={option.title}
              className="rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm sm:p-8"
            >
              <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
                Opplevelsestur
              </p>
              <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
                {option.title}
              </h2>
              <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
                <span className="rounded-full bg-[#f0e8dc] px-4 py-2">
                  {option.price}
                </span>
                <span className="rounded-full bg-[#f0e8dc] px-4 py-2">
                  {option.duration}
                </span>
              </div>
              <p className="mt-6 leading-7 text-[#4f5a54]">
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
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Slik fungerer det
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              En gave som planlegges rundt en trygg flydag.
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {flow.map((step, index) => (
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

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-24">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Flyet og krav
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            ASK-21 er et trygt og solid skolefly.
          </h2>
        </div>
        <div className="rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm sm:p-8">
          <ul className="space-y-4 text-[#4f5a54]">
            {requirements.map((item) => (
              <li key={item} className="flex gap-3 leading-7">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
