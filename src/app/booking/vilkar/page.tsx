import { type Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import {
  BOOKING_CLOSES_TEXT,
  CUSTOMER_CANCELLATION_LIMIT_HOURS,
  EXPERIENCES,
  formatNok,
  MAX_PASSENGER_WEIGHT_KG,
  PAYMENT_HOLD_MINUTES,
} from "@/lib/booking/config";

export const metadata: Metadata = {
  title: "Vilkår for opplevelsestur | Drammen Flyklubb",
  description:
    "Vilkår for booking, betaling, avbestilling og krav til passasjer for opplevelsestur med seilfly hos Drammen Flyklubb.",
};

const CONTACT_EMAIL = "seilfly.drammenflyklubb@gmail.com";

const sections: { id?: string; title: string; items: string[] }[] = [
  {
    title: "Arrangør",
    items: [
      "Opplevelsesturene arrangeres av Drammen Flyklubb, Seilflygruppa, og flys fra Hokksund flyplass (ENHS).",
      "Turen flys i klubbens toseters seilfly sammen med en av klubbens erfarne instruktører.",
    ],
  },
  {
    title: "Booking og betaling",
    items: [
      `Du booker ved å velge et ledig tidspunkt og betale med Vipps. Prisen er ${formatNok(EXPERIENCES.STANDARD.priceOre)} for standard opplevelsestur og ${formatNok(EXPERIENCES.AEROBATIC.priceOre)} for opplevelsestur med akrobatikk.`,
      "Når du betaler, blir beløpet reservert på kontoen din i Vipps. Beløpet trekkes først når turen er gjennomført.",
      `Bookingen er bekreftet når betalingen er godkjent i Vipps. Plassen holdes av i inntil ${PAYMENT_HOLD_MINUTES} minutter mens du fullfører betalingen; fullføres den ikke, frigis plassen.`,
      BOOKING_CLOSES_TEXT,
      "Du får bekreftelse på e-post med en lenke der du kan se, endre og avbestille bookingen.",
    ],
  },
  {
    title: "Avbestilling og endring",
    items: [
      `Du kan endre opplysninger, endre tidspunkt og avbestille selv mer enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før turen. Avbestiller du innen fristen, får du hele beløpet tilbake.`,
      `Senere enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før turen kan bookingen ikke endres. Du kan fortsatt avbestille, men da gis det ikke refusjon, med mindre turen avlyses på grunn av vær eller av klubben.`,
      "Fra kl. 20.00 dagen før turen er bookingen låst og kan ikke avbestilles på nettsiden.",
      "Møter du ikke opp til avtalt tid uten å ha avbestilt, gis det ikke refusjon.",
    ],
  },
  {
    id: "gavekort",
    title: "Gavekort uten fast dato",
    items: [
      "Du kan kjøpe et gavekort på opplevelsestur uten å velge dato. Prisen er den samme som for en tur du booker i kalenderen.",
      "Beløpet trekkes i Vipps med en gang du har godkjent betalingen. Du får gavekortet på e-post og kan skrive det ut.",
      `Mottakeren tar kontakt med Seilflygruppa på ${CONTACT_EMAIL} og oppgir gavekortnummeret for å avtale tidspunkt. Gavekortet gjelder én tur for én passasjer.`,
      "Gavekortet er gyldig i ett år fra kjøpsdatoen, og datoen står på gavekortet. Det kan ikke byttes inn i penger.",
      "Angrer du kjøpet, får du hele beløpet tilbake hvis du gir beskjed innen 14 dager og gavekortet ikke er brukt.",
      "Må en avtalt tur avlyses på grunn av vær, finner vi en ny dag sammen med mottakeren.",
    ],
  },
  {
    title: "Vær og avlysning fra klubben",
    items: [
      "Seilflyging er avhengig av været. Turen gjennomføres bare når forholdene er trygge.",
      "Avlyses turen på grunn av vær, eller av andre grunner fra klubbens side, får du hele beløpet tilbake. Du er velkommen til å booke et nytt tidspunkt.",
      "Instruktøren/piloten kan av sikkerhetshensyn avlyse eller avbryte turen, også etter oppmøte på flyplassen.",
    ],
  },
  {
    title: "Krav til passasjer",
    items: [
      `Maks vekt for passasjer er ${MAX_PASSENGER_WEIGHT_KG} kg, inkludert klær.`,
      "Personer over ca. 2 meter kan få problemer med plassen i cockpit.",
      "Passasjeren må være edru og i normalt god fysisk form.",
      "Ved tur med akrobatikk utsettes kroppen for større påkjenninger (G-krefter), og god fysisk form er ekstra viktig.",
    ],
  },
  {
    title: "Personopplysninger",
    items: [
      "Opplysningene du oppgir (navn, kontaktinformasjon, passasjerens navn og vekt og eventuell kommentar) brukes bare til å gjennomføre bookingen og til å kontakte deg om turen.",
      "Kjøper du gavekort, lagrer vi navn og kontaktinformasjon til deg som kjøper, navnet til mottakeren og hilsenen på gavekortet.",
      "Opplysningene deles ikke med andre enn de som trenger dem for å gjennomføre turen, og betalingen behandles av Vipps.",
    ],
  },
];

export default function BookingTermsPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto max-w-4xl px-5 pt-10 pb-10 sm:px-8 lg:pt-16">
        <p className="mb-4 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
          Opplevelsestur med seilfly
        </p>
        <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">
          Vilkår for opplevelsestur
        </h1>
        <p className="mt-5 text-lg leading-8 text-[#4f5a54]">
          Disse vilkårene gjelder når du booker opplevelsestur med seilfly hos
          Drammen Flyklubb, eller kjøper gavekort på en tur uten fast dato.
        </p>
      </section>

      <section className="mx-auto flex max-w-4xl flex-col gap-5 px-5 pb-16 sm:px-8 lg:pb-24">
        {sections.map((section) => (
          <article
            key={section.title}
            id={section.id}
            className="scroll-mt-24 rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-2xl font-semibold">{section.title}</h2>
            <ul className="mt-4 space-y-3 text-[#4f5a54]">
              {section.items.map((item) => (
                <li key={item} className="flex gap-3 leading-7">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}

        <article className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
          <h2 className="text-2xl font-semibold">Kontakt</h2>
          <p className="mt-4 leading-7 text-white/75">
            Drammen Flyklubb, Seilflygruppa – Hokksund flyplass. Spørsmål om
            bookingen kan sendes til{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-semibold text-white underline underline-offset-2"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
            <Link
              href="/booking"
              className="rounded-full bg-white px-6 py-3 text-[#13251f] transition hover:bg-[#f0e8dc]"
            >
              Book opplevelsestur
            </Link>
            <Link
              href="/booking/administrer"
              className="rounded-full border border-white/25 px-6 py-3 text-white transition hover:border-white/60"
            >
              Administrer booking
            </Link>
          </div>
        </article>
      </section>
    </main>
  );
}
