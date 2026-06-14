import Image from "next/image";

import { SiteHeader } from "@/app/_components/site-header";

const giftOptions = [
  {
    title: "Opplevelsestur med seilfly",
    eyebrow: "Direkte hos Drammen Flyklubb",
    price: "Fra 2 000 kr",
    duration: "Ca. 20 minutter i luften",
    image: "https://enhs.no/wp-content/uploads/2024/04/DW-i-lufta.jpg",
    alt: "Seilfly fra Drammen Flyklubb i luften",
    description:
      "En rolig og luftig opplevelse der mottakeren får se Hokksund fra luften sammen med en erfaren instruktør. Underveis kan man få prøve å styre seilflyet selv.",
    details: [
      "Standard opplevelsestur: NOK 2 000",
      "Akrobatikktur: NOK 4 000",
      "Tilpasses etter vær, kapasitet og ønsker",
    ],
    href: "https://enhs.no/home/seilflyopplevelse/",
    cta: "Les om seilflytur",
  },
  {
    title: "Flyleksjon og pilot for en dag",
    eyebrow: "Motorfly via YouWish",
    price: "Fra 1 600 kr",
    duration: "Ca. 30 minutter",
    image:
      "https://enhs.no/wp-content/uploads/elementor/thumbs/Hangar-oq59jrw3x5twprq33wzr1hmkabk25uot2v8w5tv1u8.jpg",
    alt: "Hangar ved Hokksund flyplass",
    description:
      "En introduksjon til motorfly der gavemottakeren får briefing, flytur og mulighet til å kjenne på pilotrollen sammen med erfaren pilot.",
    details: [
      "For én person, fra 18 år",
      "Gjennomføres når vær og drift tillater det",
      "Digitalt gavekort kan leveres raskt via YouWish",
    ],
    href: "https://youwish.no/opplevelser/provefly-et-motorfly",
    cta: "Kjøp motorflygave",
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
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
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
                <a
                  href={option.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
                >
                  {option.cta}
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#13251f] px-5 py-16 text-white sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Slik fungerer det
            </p>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              En enkel gave, planlagt rundt trygge forhold.
            </h2>
          </div>
          <div className="grid gap-3">
            {steps.map((step, index) => (
              <div
                key={step}
                className="rounded-lg border border-white/12 bg-white/[0.04] p-5"
              >
                <p className="text-sm font-semibold text-white/45">
                  0{index + 1}
                </p>
                <p className="mt-3 text-lg leading-7">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
