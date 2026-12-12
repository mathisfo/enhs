import Link from "next/link";
import { type ReactNode } from "react";

import { SignOutButton } from "./sign-out-button";

const TABS = [
  { key: "news", label: "Nyheter", href: "/admin" },
  { key: "booking", label: "Booking", href: "/admin/booking" },
] as const;

export type AdminTab = (typeof TABS)[number]["key"];

export function AdminHeader({
  active,
  title,
  userName,
  maxWidthClass = "max-w-4xl",
  actions,
}: {
  active: AdminTab;
  title: string;
  userName: string;
  maxWidthClass?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="border-b border-black/10 bg-[#f7f4ee]/90 backdrop-blur">
      <div
        className={`mx-auto flex flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-8 ${maxWidthClass}`}
      >
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Administrasjon
          </p>
          <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-[#4f5a54]">{userName}</span>
          {actions}
          <SignOutButton />
        </div>
      </div>
      <nav
        aria-label="Administrasjon"
        className={`mx-auto mt-4 flex gap-1 px-5 sm:px-8 ${maxWidthClass}`}
      >
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          return (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "border-[#c55f3b] text-[#19201d]"
                  : "border-transparent text-[#6f7d72] hover:text-[#19201d]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
