import Link from "next/link";

const pilotLinks = [{ label: "Flyplassen", href: "/flyplassen" }];
const subgroupLinks = [
  { label: "Seilfly", href: "/seilfly" },
  { label: "Motorfly", href: "/motorfly" },
  { label: "Sportsfly", href: "/sportsfly" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-black/10 bg-[#f7f4ee]/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8 md:flex-row md:items-center md:justify-between">
        <Link
          href="/"
          className="flex items-center gap-3"
          aria-label="Drammen Flyklubb hjem"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#13251f] text-sm font-semibold text-white">
            DFK
          </span>
          <span className="text-base font-semibold tracking-[0.18em] uppercase">
            Drammen Flyklubb
          </span>
        </Link>

        <div className="flex w-full flex-wrap items-center gap-5 text-sm font-medium text-[#48544d] md:w-auto md:gap-8">
          <Link
            href="/gave"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            Gi en flytur i gave
          </Link>
          <details className="group relative shrink-0">
            <summary className="flex cursor-pointer list-none items-center gap-2 transition hover:text-[#19201d] [&::-webkit-details-marker]:hidden">
              Undergrupper
              <span className="text-xs transition group-open:rotate-180">
                ⌄
              </span>
            </summary>
            <div className="absolute top-8 left-0 z-30 min-w-44 rounded-lg border border-black/10 bg-[#fffaf2] p-2 shadow-lg">
              {subgroupLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-md px-3 py-2 text-[#48544d] transition hover:bg-[#f0e8dc] hover:text-[#19201d]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </details>

          <details className="group relative shrink-0">
            <summary className="flex cursor-pointer list-none items-center gap-2 transition hover:text-[#19201d] [&::-webkit-details-marker]:hidden">
              For piloter
              <span className="text-xs transition group-open:rotate-180">
                ⌄
              </span>
            </summary>
            <div className="absolute top-8 left-0 z-30 min-w-44 rounded-lg border border-black/10 bg-[#fffaf2] p-2 shadow-lg">
              {pilotLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-md px-3 py-2 text-[#48544d] transition hover:bg-[#f0e8dc] hover:text-[#19201d]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </details>

          <Link
            href="/#klubben"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            Klubben
          </Link>
          <Link
            href="/#opplaering"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            Opplæring
          </Link>
          <Link
            href="/kontakt"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            Kontakt
          </Link>
        </div>
      </nav>
    </header>
  );
}
