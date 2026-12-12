import { type Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SiteHeader } from "@/app/_components/site-header";

import { ManageBooking } from "../_components/manage-booking";
import { Spinner } from "../_components/ui";

export const metadata: Metadata = {
  title: "Administrer booking | Drammen Flyklubb",
  robots: { index: false },
};

export default function ManageBookingPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto max-w-5xl px-5 pt-10 pb-8 sm:px-8 lg:pt-16">
        <p className="mb-4 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
          Opplevelsestur med seilfly
        </p>
        <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">
          Administrer booking
        </h1>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 lg:pb-24">
        <Suspense fallback={<Spinner label="Laster …" />}>
          <ManageBooking />
        </Suspense>
        <p className="mt-10 text-sm text-[#4f5a54]">
          Vil du booke en ny tur?{" "}
          <Link
            href="/booking"
            className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
          >
            Gå til booking
          </Link>
        </p>
      </section>
    </main>
  );
}
