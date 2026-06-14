import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import { T, type LocalizedString } from "@/i18n/i18n-provider";

const pprOptions = [
  {
    role: { nb: "Flyplassjef", en: "Airfield Manager" },
    name: "Per Olav Håre",
    phone: "+47 416 12 148",
    href: "tel:+4741612148",
  },
  {
    role: { nb: "Ass. flyplassjef", en: "Assistant Airfield Manager" },
    name: "Espen Kjæmperud",
    phone: "+47 917 80 313",
    href: "tel:+4791780313",
  },
  {
    role: { nb: "E-post", en: "Email" },
    name: { nb: "Flyplassjef", en: "Airfield Manager" },
    email: "flyplassjef@drammenflyklubb.no",
    href: "mailto:flyplassjef@drammenflyklubb.no",
  },
] satisfies Array<{
  role: LocalizedString;
  name: string | LocalizedString;
  phone?: string;
  email?: string;
  href: string;
}>;

const requestChecklist = [
  {
    nb: "Send PPR-forespørsel før bruk av flyplassen.",
    en: "Send a PPR request before using the airfield.",
  },
  {
    nb: "Bruk SMS, telefon eller e-post til ett av kontaktpunktene under.",
    en: "Use SMS, phone or email to one of the contact points below.",
  },
  {
    nb: "Oppgi luftfartøy, ønsket tidspunkt, kontaktinfo og relevant flygeplan/intensjon.",
    en: "Include aircraft, requested time, contact information and relevant flight plan or intention.",
  },
  {
    nb: "Avvent bekreftelse før du planlegger landing på ENHS.",
    en: "Wait for confirmation before planning to land at ENHS.",
  },
] satisfies LocalizedString[];

export default function PprPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            <T text={{ nb: "For piloter", en: "For Pilots" }} />
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            ENHS PPR
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            <T
              text={{
                nb: "Besøkende piloter må innhente PPR før bruk av Hokksund flyplass. Send forespørselen via SMS, telefon eller e-post til flyplassjef eller assisterende flyplassjef.",
                en: "Visiting pilots must obtain PPR before using Hokksund Airfield. Send the request by SMS, phone or email to the airfield manager or assistant airfield manager.",
              }}
            />
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <Link
              href="/flyplassen"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              <T text={{ nb: "Se flyplassdata", en: "View airfield data" }} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-24">
        <div className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
          <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
            <T text={{ nb: "PPR-forespørsel", en: "PPR Request" }} />
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
            <T
              text={{
                nb: "Kontakt ett av punktene under før ankomst.",
                en: "Contact one of the options below before arrival.",
              }}
            />
          </h2>
          <p className="mt-5 leading-7 text-white/75">
            <T
              text={{
                nb: "PPR er en forhåndstillatelse, ikke en generell åpning. Vent på bekreftelse og sjekk alltid flyplassdata, operativ status og lokale prosedyrer før flyging.",
                en: "PPR is prior permission, not a general opening. Wait for confirmation and always check airfield data, operational status and local procedures before flying.",
              }}
            />
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {pprOptions.map((option) => (
            <a
              key={option.href}
              href={option.href}
              className="rounded-lg border border-black/10 bg-white/70 p-5 transition hover:border-[#13251f]/35 hover:bg-white"
            >
              <p className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
                <T text={option.role} />
              </p>
              <p className="mt-2 text-lg font-semibold text-[#19201d]">
                {typeof option.name === "string" ? (
                  option.name
                ) : (
                  <T text={option.name} />
                )}
              </p>
              <p className="mt-3 min-w-0 text-sm leading-6 break-all text-[#4f5a54]">
                {option.phone ?? option.email}
              </p>
            </a>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:pb-28">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            <T text={{ nb: "Sjekkliste", en: "Checklist" }} />
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            <T
              text={{
                nb: "Gjør forespørselen enkel å behandle.",
                en: "Make your request easy to process.",
              }}
            />
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {requestChecklist.map((item, index) => (
            <div
              key={item.nb}
              className="rounded-lg border border-black/10 bg-white/70 p-5"
            >
              <p className="text-sm font-semibold text-[#6f7d72]">
                0{index + 1}
              </p>
              <p className="mt-3 leading-7 text-[#4f5a54]">
                <T text={item} />
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
