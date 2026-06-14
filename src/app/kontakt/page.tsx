import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";

type Contact = {
  role: string;
  name: string;
  email?: string;
  phone?: string;
};

const boardContacts: Contact[] = [
  {
    role: "Styreleder",
    name: "Sondre Holmen",
  },
  {
    role: "Medlem",
    name: "Mathias Fossum",
  },
  {
    role: "Medlem",
    name: "Fredrik Øystese",
  },
  {
    role: "Medlem",
    name: "Torbjørn Iversen",
  },
];

const boardEmail = "styret@drammenflyklubb.no";

const contactGroups = [
  {
    title: "Seilflygruppa",
    description:
      "For spørsmål om seilflyaktivitet, skole, slep, acro og praktisk gjennomføring.",
    href: "/seilfly",
    contacts: [
      { role: "Leder", name: "Fredrik Øystese" },
      { role: "Nestleder", name: "Mats Holen", phone: "+47 907 37 210" },
      { role: "Slepsjef", name: "Vegard Halden" },
      { role: "Acrosjef", name: "Vegard Halden" },
      {
        role: "Kontakt oss",
        name: "Seilflygruppa",
        email: "seilfly.drammenflyklubb@gmail.com",
      },
      {
        role: "Skolesjef",
        name: "Jon Vedum",
        email: "skolesjef.seil@drammenflyklubb.no",
      },
    ],
  },
  {
    title: "Sportsflygruppa",
    description:
      "For demotur, elevstart, tekniske spørsmål og sportsflydokumenter.",
    href: "/sportsfly",
    contacts: [
      {
        role: "Leder Sportsflygruppa",
        name: "Mathias Fossum",
        email: "leder.sportsfly@drammenflyklubb.no",
      },
      {
        role: "Teknisk sjef",
        name: "Knut Egil Sundt",
        email: "kesundt@kestral.no",
        phone: "+47 911 76 388",
      },
      {
        role: "Skolesjef",
        name: "Vegard Halden",
        email: "skolesjef.sportsfly@drammenflyklubb.no",
        phone: "+47 932 03 700",
      },
    ],
  },
  {
    title: "Motorgruppa",
    description:
      "For prøvetime, motorflyskole, teoriundervisning og klubbflyging.",
    href: "/motorfly",
    contacts: [
      {
        role: "Leder Motorgruppa",
        name: "Torbjørn Iversen",
        email: "leder.motor@drammenflyklubb.no",
        phone: "+47 957 44 825",
      },
      {
        role: "Skolesjef",
        name: "Oddvar Grøstad",
        email: "skolesjef.motor@drammenflyklubb.no",
        phone: "+47 913 21 237",
      },
      { role: "Instruktør", name: "Kjell Øpstad", phone: "+47 900 47 833" },
      { role: "Instruktør", name: "Mahmood Akbar", phone: "+47 977 87 622" },
    ],
  },
];

function mailTo(email: string) {
  return `mailto:${email}`;
}

function telTo(phone: string) {
  return `tel:${phone.replace(/\s/g, "")}`;
}

function ContactPerson({ contact }: { contact: Contact }) {
  return (
    <div className="border-t border-black/10 pt-4 first:border-t-0 first:pt-0">
      <p className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
        {contact.role}
      </p>
      <p className="mt-1 text-lg font-semibold text-[#19201d]">
        {contact.name}
      </p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#4f5a54]">
        {contact.email && (
          <a
            href={mailTo(contact.email)}
            className="min-w-0 break-all underline-offset-4 hover:underline"
          >
            {contact.email}
          </a>
        )}
        {contact.phone && (
          <a
            href={telTo(contact.phone)}
            className="min-w-0 break-all underline-offset-4 hover:underline"
          >
            {contact.phone}
          </a>
        )}
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Kontakt
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Kontakt Drammen Flyklubb
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Her finner du kontaktpersoner for styret og undergruppene. Velg
            gruppen som passer spørsmålet ditt best, så kommer du raskere til
            riktig person.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
                Styret
              </p>
              <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
                Kontaktpunkt for Drammen Flyklubb.
              </h2>
              <a
                href={mailTo(boardEmail)}
                className="mt-6 inline-flex max-w-full rounded-full bg-white px-5 py-3 text-sm font-semibold break-all text-[#13251f] transition hover:bg-[#f0e8dc]"
              >
                {boardEmail}
              </a>
            </div>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {boardContacts.map((contact) => (
                <div
                  key={`${contact.role}-${contact.name}`}
                  className="min-w-0 rounded-lg border border-white/12 bg-white/[0.04] p-5"
                >
                  <p className="text-xs font-semibold tracking-[0.18em] text-white/45 uppercase">
                    {contact.role}
                  </p>
                  <p className="mt-2 text-lg font-semibold">{contact.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="grid gap-5 lg:grid-cols-3">
          {contactGroups.map((group) => (
            <article
              key={group.title}
              className="rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm sm:p-8"
            >
              <div className="flex min-h-44 flex-col justify-between gap-5">
                <div>
                  <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
                    Undergruppe
                  </p>
                  <h2 className="mt-3 text-3xl leading-tight font-semibold">
                    {group.title}
                  </h2>
                  <p className="mt-4 text-sm leading-6 text-[#4f5a54]">
                    {group.description}
                  </p>
                </div>
                <Link
                  href={group.href}
                  className="text-sm font-semibold text-[#13251f] underline-offset-4 hover:underline"
                >
                  Les mer om {group.title.toLowerCase()}
                </Link>
              </div>

              <div className="mt-6 space-y-4">
                {group.contacts.map((contact) => (
                  <ContactPerson
                    key={`${group.title}-${contact.role}-${contact.name}`}
                    contact={contact}
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
