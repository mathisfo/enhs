import Image from "next/image";
import Link from "next/link";

import { SiteHeader } from "@/app/_components/site-header";
import { T, type LocalizedString } from "@/i18n/i18n-provider";

const highlights = [
  { value: "1936", label: { nb: "Stiftet", en: "Founded" } },
  { value: "200+", label: { nb: "Medlemmer", en: "Members" } },
  { value: "7+", label: { nb: "Klubbfly", en: "Club Aircraft" } },
];

const trainingPaths = [
  {
    title: "SPL",
    subtitle: "Sailplane Pilot Licence",
    group: { nb: "Seilfly", en: "Gliding" },
    href: "/seilfly",
    text: {
      nb: "SPL er seilflysertifikatet for deg som vil lære å fly seilfly. Opplæringen skjer i seilflygruppa med teori, praktisk flyging, briefing og klubbens bakketjeneste som en naturlig del av flydagen.",
      en: "SPL is the licence for pilots who want to fly sailplanes. Training takes place in the gliding group with theory, practical flying, briefings and ground service as natural parts of each flying day.",
    },
    cta: { nb: "Les mer om seilfly", en: "Read more about gliding" },
  },
  {
    title: "Sportsflybevis",
    subtitle: "Sportsflybevis",
    group: { nb: "Sportsfly", en: "Light Sport Aircraft" },
    badge: { nb: "Kommer høst 2027", en: "Coming autumn 2027" },
    href: "/sportsfly",
    text: {
      nb: "Sportsflybevis er veien inn i moderne toseters sportsflyging. Klubben flyr WT9 Dynamic og tilbyr en effektiv inngang til pilotrollen med demotur, elevstart og videre trening i sportsflygruppa.",
      en: "The sports aircraft certificate is the entry into modern two-seat light sport flying. The club operates a WT9 Dynamic and offers demo flights, student starts and further training in the sports aircraft group.",
    },
    cta: { nb: "Les mer om sportsfly", en: "Read more about sports aircraft" },
  },
  {
    title: "PPL og LAPL(A)",
    subtitle: "Private Pilot Licence | Light Aircraft Pilot Licence",
    group: { nb: "Motorfly", en: "Powered Aircraft" },
    href: "/motorfly",
    text: {
      nb: "PPL(A) og LAPL(A) er sertifikater for motorfly. Motorflyskolen tilbyr prøvetime, støtteundervisning i teori og praktisk opplæring på Cessna 172SP med instruktører fra klubben.",
      en: "PPL(A) and LAPL(A) are powered aircraft licences. The motor flight school offers trial lessons, theory support and practical training on a Cessna 172SP with club instructors.",
    },
    cta: { nb: "Les mer om motorfly", en: "Read more about powered aircraft" },
  },
] satisfies Array<{
  title: string;
  subtitle: string;
  group: LocalizedString;
  badge?: LocalizedString;
  href: string;
  text: LocalizedString;
  cta: LocalizedString;
}>;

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
            <T text={{ nb: "Hokksund flyplass", en: "Hokksund Airfield" }} />
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            <T
              text={{
                nb: "Opplev flygleden i Drammen Flyklubb",
                en: "Experience the joy of flying with Drammen Flyklubb",
              }}
            />
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-[#4f5a54]">
            <T
              text={{
                nb: "En av landets eldste flyklubber, med et aktivt miljø for seilfly, sportsfly og motorfly. Klubben holder til på Hokksund flyplass og tar imot nye elever, besøkende og nysgjerrige piloter gjennom hele året.",
                en: "One of Norway's oldest flying clubs, with an active environment for gliding, light sport aircraft and powered aircraft. The club is based at Hokksund Airfield and welcomes new students, visitors and curious pilots throughout the year.",
              }}
            />
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/kontakt"
              className="rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
            >
              <T text={{ nb: "Kontakt oss", en: "Contact us" }} />
            </Link>
            <Link
              href="/gave"
              className="rounded-full bg-[#c55f3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ab5032]"
            >
              <T text={{ nb: "Gi en flytur i gave", en: "Gift a flight" }} />
            </Link>
            <a
              href="#opplaering"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-sm font-semibold text-[#19201d] transition hover:border-[#13251f]/50"
            >
              <T text={{ nb: "Se opplæring", en: "View training" }} />
            </a>
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-lg bg-[#d8d4c9] shadow-sm lg:min-h-[560px]">
          <Image
            src="/front.jpeg"
            alt="Drammen Flyklubb på Hokksund flyplass"
            fill
            priority
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111916]/85 to-transparent p-6 text-white">
            <p className="max-w-md text-sm leading-6 text-white/80">
              <T
                text={{
                  nb: "Flyplassveien 48, 3302 Hokksund",
                  en: "Flyplassveien 48, 3302 Hokksund",
                }}
              />
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-black/10 bg-white/55">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-black/10 px-5 sm:px-8">
          {highlights.map((item) => (
            <div key={item.value} className="py-7 text-center sm:py-10">
              <p className="text-3xl font-semibold sm:text-5xl">{item.value}</p>
              <p className="mt-2 text-xs font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                <T text={item.label} />
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="gavekort"
        className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 lg:pt-24"
      >
        <div className="grid overflow-hidden rounded-lg bg-[#13251f] text-white shadow-sm lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              <T text={{ nb: "Gavekort", en: "Gift card" }} />
            </p>
            <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-5xl">
              <T
                text={{
                  nb: "Gi bort en opplevelsestur med seilfly",
                  en: "Give a glider flight as a gift",
                }}
              />
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
              <T
                text={{
                  nb: "Kjøp gavekort uten fast dato, betal med Vipps og skriv det ut selv. Mottakeren avtaler tidspunkt med klubben når det passer. Gavekortet er gyldig i ett år.",
                  en: "Buy a gift card without a fixed date, pay with Vipps and print it yourself. The recipient agrees a time with the club when it suits them. The gift card is valid for one year.",
                }}
              />
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
              <Link
                href="/booking/gavekort"
                className="rounded-full bg-[#c55f3b] px-6 py-3 text-white transition hover:bg-[#ab5032]"
              >
                <T text={{ nb: "Kjøp gavekort", en: "Buy a gift card" }} />
              </Link>
              <Link
                href="/booking"
                className="rounded-full border border-white/25 px-6 py-3 text-white transition hover:border-white/60"
              >
                <T text={{ nb: "Book tidspunkt", en: "Book a time" }} />
              </Link>
            </div>
          </div>
          <div className="relative min-h-[260px] lg:min-h-[420px]">
            <Image
              src="/dw-i-lufta.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section
        id="klubben"
        className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:py-28"
      >
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            <T text={{ nb: "Klubben", en: "The Club" }} />
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            <T
              text={{
                nb: "Lang historie, moderne klubbhus og aktivitet året rundt.",
                en: "A long history, modern clubhouse and year-round activity.",
              }}
            />
          </h2>
        </div>
        <div className="space-y-6 text-lg leading-8 text-[#4f5a54]">
          <p>
            <T
              text={{
                nb: "Drammen Flyklubb har rundt 200 medlemmer og et bredt luftsportsmiljø på Hokksund flyplass, parallelt med E134. Her gjennomføres opplæring, klubbflyging og sosiale aktiviteter gjennom hele sesongen.",
                en: "Drammen Flyklubb has around 200 members and a broad aviation community at Hokksund Airfield, parallel to the E134. Training, club flying and social activities take place throughout the season.",
              }}
            />
          </p>
          <p>
            <T
              text={{
                nb: "Klubben drifter seilfly, sportsfly og motorfly, i tillegg til klassiske fly som er tilgjengelige for medlemmene. Flyplassen har et moderne, fullt utstyrt og tilgjengelig klubbhus.",
                en: "The club operates sailplanes, light sport aircraft and powered aircraft, in addition to classic aircraft available to members. The airfield has a modern, fully equipped and accessible clubhouse.",
              }}
            />
          </p>
        </div>
      </section>

      <section
        id="opplaering"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28"
      >
        <div className="max-w-3xl">
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            <T text={{ nb: "Opplæring", en: "Training" }} />
          </p>
          <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
            <T
              text={{
                nb: "Finn veien til riktig sertifikat eller flygebevis.",
                en: "Find the path to the right licence or certificate.",
              }}
            />
          </h2>
          <p className="mt-6 text-lg leading-8 text-[#4f5a54]">
            <T
              text={{
                nb: "Drammen Flyklubb tilbyr opplæring i tre undergrupper. Velg retningen som passer deg best, enten du vil fly seilfly, sportsfly eller motorfly.",
                en: "Drammen Flyklubb offers training in three groups. Choose the path that suits you best, whether you want to fly sailplanes, light sport aircraft or powered aircraft.",
              }}
            />
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {trainingPaths.map((path) => (
            <Link
              key={path.href}
              href={path.href}
              className="rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#13251f]/35 hover:bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#6f7d72] uppercase">
                  <T text={path.group} />
                </p>
                {path.badge && (
                  <span className="shrink-0 rounded-full bg-[#c55f3b]/12 px-2.5 py-0.5 text-xs font-semibold text-[#9c3f1f]">
                    <T text={path.badge} />
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-3xl leading-tight font-semibold">
                {path.title}
              </h3>
              <p className="mt-2 text-sm font-semibold text-[#c55f3b]">
                {path.subtitle}
              </p>
              <p className="mt-5 text-base leading-7 text-[#4f5a54]">
                <T text={path.text} />
              </p>
              <p className="mt-8 text-sm font-semibold text-[#13251f]">
                <T text={path.cta} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <footer
        id="kontakt"
        className="border-t border-black/10 bg-white/55 px-5 py-12 sm:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              <T text={{ nb: "Kontakt", en: "Contact" }} />
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              <T
                text={{
                  nb: "Klar for å oppleve flygleden?",
                  en: "Ready to experience the joy of flying?",
                }}
              />
            </h2>
            <p className="mt-4 max-w-xl text-[#4f5a54]">
              <T
                text={{
                  nb: "Drammen Flyklubb, Flyplassveien 48, 3302 Hokksund, Norway",
                  en: "Drammen Flyklubb, Flyplassveien 48, 3302 Hokksund, Norway",
                }}
              />
            </p>
          </div>
          <a
            href="mailto:post@enhs.no"
            className="w-fit rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33]"
          >
            <T text={{ nb: "Send e-post", en: "Send email" }} />
          </a>
        </div>
      </footer>
    </main>
  );
}
