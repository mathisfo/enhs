import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import { T, type LocalizedString } from "@/i18n/i18n-provider";
import { api } from "@/trpc/server";

type Contact = {
  role: LocalizedString;
  name: string;
  email?: string;
  phone?: string;
};

const boardContacts: Contact[] = [
  {
    role: { nb: "Styreleder", en: "Chair" },
    name: "Sondre Holmen",
  },
  {
    role: { nb: "Medlem", en: "Board Member" },
    name: "Mathias Fossum",
  },
  {
    role: { nb: "Medlem", en: "Board Member" },
    name: "Fredrik Øystese",
  },
  {
    role: { nb: "Medlem", en: "Board Member" },
    name: "Torbjørn Iversen",
  },
];

const boardEmail = "styret@drammenflyklubb.no";

// Maps Enhetsregisteret role codes to localized labels; unknown codes fall back
// to the registry's Norwegian description for both languages.
const boardRoleLabels: Record<string, LocalizedString> = {
  LEDE: { nb: "Styreleder", en: "Chair" },
  NEST: { nb: "Nestleder", en: "Deputy Chair" },
  MEDL: { nb: "Styremedlem", en: "Board Member" },
  VARA: { nb: "Varamedlem", en: "Deputy Member" },
};

const contactGroups = [
  {
    title: "Seilflygruppa",
    translatedTitle: { nb: "Seilflygruppa", en: "Gliding Group" },
    description: {
      nb: "For spørsmål om seilflyaktivitet, skole, slep, acro og praktisk gjennomføring.",
      en: "For questions about gliding activity, school, towing, aerobatics and practical arrangements.",
    },
    href: "/seilfly",
    contacts: [
      { role: { nb: "Leder", en: "Lead" }, name: "Fredrik Øystese" },
      {
        role: { nb: "Nestleder", en: "Deputy Lead" },
        name: "Mats Holen",
        phone: "+47 907 37 210",
      },
      { role: { nb: "Slepsjef", en: "Tow Lead" }, name: "Vegard Halden" },
      {
        role: { nb: "Acrosjef", en: "Aerobatics Lead" },
        name: "Vegard Halden",
      },
      {
        role: { nb: "Kontakt oss", en: "Contact" },
        name: "Seilflygruppa",
        email: "seilfly.drammenflyklubb@gmail.com",
      },
      {
        role: { nb: "Skolesjef", en: "Head of Training" },
        name: "Jon Vedum",
        email: "skolesjef.seil@drammenflyklubb.no",
      },
    ],
  },
  {
    title: "Sportsflygruppa",
    translatedTitle: {
      nb: "Sportsflygruppa",
      en: "Light Sport Aircraft Group",
    },
    description: {
      nb: "For demotur, elevstart, tekniske spørsmål og sportsflydokumenter.",
      en: "For demo flights, student starts, technical questions and sports aircraft documents.",
    },
    href: "/sportsfly",
    contacts: [
      {
        role: { nb: "Leder Sportsflygruppa", en: "Light Sport Aircraft Lead" },
        name: "Mathias Fossum",
        email: "leder.sportsfly@drammenflyklubb.no",
      },
      {
        role: { nb: "Teknisk sjef", en: "Technical Manager" },
        name: "Knut Egil Sundt",
        email: "kesundt@kestral.no",
        phone: "+47 911 76 388",
      },
      {
        role: { nb: "Skolesjef", en: "Head of Training" },
        name: "Vegard Halden",
        email: "skolesjef.sportsfly@drammenflyklubb.no",
        phone: "+47 932 03 700",
      },
    ],
  },
  {
    title: "Motorgruppa",
    translatedTitle: { nb: "Motorgruppa", en: "Powered Aircraft Group" },
    description: {
      nb: "For prøvetime, motorflyskole, teoriundervisning og klubbflyging.",
      en: "For trial lessons, powered aircraft training, theory instruction and club flying.",
    },
    href: "/motorfly",
    contacts: [
      {
        role: { nb: "Leder Motorgruppa", en: "Powered Aircraft Lead" },
        name: "Torbjørn Iversen",
        email: "leder.motor@drammenflyklubb.no",
        phone: "+47 957 44 825",
      },
      {
        role: { nb: "Skolesjef", en: "Head of Training" },
        name: "Oddvar Grøstad",
        email: "skolesjef.motor@drammenflyklubb.no",
        phone: "+47 913 21 237",
      },
      {
        role: { nb: "Instruktør", en: "Instructor" },
        name: "Kjell Øpstad",
        phone: "+47 900 47 833",
      },
      {
        role: { nb: "Instruktør", en: "Instructor" },
        name: "Mahmood Akbar",
        phone: "+47 977 87 622",
      },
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
        <T text={contact.role} />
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

export default async function ContactPage() {
  // Live board from Enhetsregisteret, falling back to the static list if the
  // registry is unreachable.
  const liveBoard = await api.org.board().catch(() => null);
  const board =
    liveBoard && liveBoard.length > 0
      ? liveBoard.map((member) => ({
          role: boardRoleLabels[member.roleCode] ?? {
            nb: member.roleLabel,
            en: member.roleLabel,
          },
          name: member.name,
        }))
      : boardContacts.map((contact) => ({
          role: contact.role,
          name: contact.name,
        }));

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            <T text={{ nb: "Kontakt", en: "Contact" }} />
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            <T
              text={{
                nb: "Kontakt Drammen Flyklubb",
                en: "Contact Drammen Flyklubb",
              }}
            />
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            <T
              text={{
                nb: "Her finner du kontaktpersoner for styret og undergruppene. Velg gruppen som passer spørsmålet ditt best, så kommer du raskere til riktig person.",
                en: "Here you will find contacts for the board and the club groups. Choose the group that best matches your question so it reaches the right person faster.",
              }}
            />
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
                <T text={{ nb: "Styret", en: "The Board" }} />
              </p>
              <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
                <T
                  text={{
                    nb: "Kontaktpunkt for Drammen Flyklubb.",
                    en: "Contact point for Drammen Flyklubb.",
                  }}
                />
              </h2>
              <a
                href={mailTo(boardEmail)}
                className="mt-6 inline-flex max-w-full rounded-full bg-white px-5 py-3 text-sm font-semibold break-all text-[#13251f] transition hover:bg-[#f0e8dc]"
              >
                {boardEmail}
              </a>
            </div>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {board.map((member) => (
                <div
                  key={`${member.role.nb}-${member.name}`}
                  className="min-w-0 rounded-lg border border-white/12 bg-white/[0.04] p-5"
                >
                  <p className="text-xs font-semibold tracking-[0.18em] text-white/45 uppercase">
                    <T text={member.role} />
                  </p>
                  <p className="mt-2 text-lg font-semibold">{member.name}</p>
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
                    <T text={{ nb: "Undergruppe", en: "Group" }} />
                  </p>
                  <h2 className="mt-3 text-3xl leading-tight font-semibold">
                    <T text={group.translatedTitle} />
                  </h2>
                  <p className="mt-4 text-sm leading-6 text-[#4f5a54]">
                    <T text={group.description} />
                  </p>
                </div>
                <Link
                  href={group.href}
                  className="text-sm font-semibold text-[#13251f] underline-offset-4 hover:underline"
                >
                  <T
                    text={{
                      nb: `Les mer om ${group.title.toLowerCase()}`,
                      en: `Read more about ${group.translatedTitle.en.toLowerCase()}`,
                    }}
                  />
                </Link>
              </div>

              <div className="mt-6 space-y-4">
                {group.contacts.map((contact) => (
                  <ContactPerson
                    key={`${group.title}-${contact.role.nb}-${contact.name}`}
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
