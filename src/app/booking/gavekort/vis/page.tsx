import { type Metadata } from "next";
import { Suspense } from "react";

import { SiteHeader } from "@/app/_components/site-header";

import { Spinner } from "../../_components/ui";
import { GiftCardPage } from "../_components/gift-card-view";

export const metadata: Metadata = {
  title: "Gavekort | Drammen Flyklubb",
  robots: { index: false },
};

export default function GiftCardViewPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d] print:min-h-0 print:bg-white">
      <div className="print:hidden">
        <SiteHeader />
      </div>

      <section className="mx-auto max-w-5xl px-5 pt-10 pb-8 sm:px-8 lg:pt-16 print:hidden">
        <p className="mb-4 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
          Opplevelsestur med seilfly
        </p>
        <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">
          Gavekort
        </h1>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 lg:pb-24 print:max-w-none print:p-0">
        <Suspense fallback={<Spinner label="Laster …" />}>
          <GiftCardPage />
        </Suspense>
      </section>
    </main>
  );
}
