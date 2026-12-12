"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useI18n, type LocalizedString } from "@/i18n/i18n-provider";

type HeaderLink = {
  label: LocalizedString;
  href: string;
};

const pilotLinks: HeaderLink[] = [
  { label: { nb: "Flyparken", en: "The Fleet" }, href: "/flyparken" },
  { label: { nb: "Flyplassen", en: "The Airfield" }, href: "/flyplassen" },
  { label: { nb: "PPR", en: "PPR" }, href: "/ppr" },
  { label: { nb: "Dokumenter", en: "Documents" }, href: "/dokumenter" },
];
const subgroupLinks: HeaderLink[] = [
  { label: { nb: "Seilfly", en: "Gliding" }, href: "/seilfly" },
  { label: { nb: "Motorfly", en: "Powered Aircraft" }, href: "/motorfly" },
  {
    label: { nb: "Sportsfly", en: "Light Sport Aircraft" },
    href: "/sportsfly",
  },
];

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={`h-3 w-3 transition-transform duration-200 ${
        open ? "rotate-180" : ""
      }`}
    >
      <path
        d="M3 4.5 6 7.5l3-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NavDropdown({
  id,
  label,
  links,
  isOpen,
  onToggle,
  onClose,
  t,
}: {
  id: string;
  label: string;
  links: HeaderLink[];
  isOpen: boolean;
  onToggle: (id: string) => void;
  onClose: () => void;
  t: (value: LocalizedString) => string;
}) {
  return (
    <div data-nav-dropdown className="relative shrink-0">
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="flex cursor-pointer items-center gap-1.5 transition hover:text-[#19201d]"
      >
        {label}
        <Chevron open={isOpen} />
      </button>
      {isOpen && (
        <div className="absolute top-8 left-0 z-30 min-w-44 rounded-lg border border-black/10 bg-[#fffaf2] p-2 shadow-lg">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="block rounded-md px-3 py-2 text-[#48544d] transition hover:bg-[#f0e8dc] hover:text-[#19201d]"
            >
              {t(link.label)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const { locale, setLocale, t } = useI18n();
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Close the open menu on a click outside any dropdown, or on Escape.
  useEffect(() => {
    if (!openMenu) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target;
      if (target instanceof Element && !target.closest("[data-nav-dropdown]")) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenu(null);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  // Toggling a menu closes whichever menu was previously open (single state).
  const toggleMenu = (id: string) =>
    setOpenMenu((current) => (current === id ? null : id));
  const closeMenu = () => setOpenMenu(null);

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
            {t({ nb: "Gi en flytur i gave", en: "Gift a flight" })}
          </Link>
          <Link
            href="/booking"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            {t({ nb: "Book opplevelsestur", en: "Book a glider flight" })}
          </Link>

          <NavDropdown
            id="subgroups"
            label={t({ nb: "Undergrupper", en: "Groups" })}
            links={subgroupLinks}
            isOpen={openMenu === "subgroups"}
            onToggle={toggleMenu}
            onClose={closeMenu}
            t={t}
          />

          <NavDropdown
            id="pilots"
            label={t({ nb: "For piloter", en: "For Pilots" })}
            links={pilotLinks}
            isOpen={openMenu === "pilots"}
            onToggle={toggleMenu}
            onClose={closeMenu}
            t={t}
          />

          <Link
            href="/#klubben"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            {t({ nb: "Klubben", en: "The Club" })}
          </Link>
          <Link
            href="/#opplaering"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            {t({ nb: "Opplæring", en: "Training" })}
          </Link>
          <Link
            href="/kontakt"
            className="shrink-0 transition hover:text-[#19201d]"
          >
            {t({ nb: "Kontakt", en: "Contact" })}
          </Link>
          <div className="flex rounded-full border border-black/10 bg-white/55 p-1 text-xs font-semibold text-[#48544d]">
            <button
              type="button"
              onClick={() => setLocale("nb")}
              aria-pressed={locale === "nb"}
              className={`rounded-full px-3 py-1 transition ${
                locale === "nb"
                  ? "bg-[#13251f] text-white"
                  : "hover:text-[#19201d]"
              }`}
            >
              NO
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`rounded-full px-3 py-1 transition ${
                locale === "en"
                  ? "bg-[#13251f] text-white"
                  : "hover:text-[#19201d]"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
