import { type Metadata } from "next";
import { Suspense } from "react";

import { Spinner } from "../_components/ui";
import { VippsMock } from "../_components/vipps-mock";

export const metadata: Metadata = {
  title: "Simulert Vipps (kun utvikling)",
  robots: { index: false },
};

export default function VippsMockPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f4ee] px-5 py-12 text-[#19201d]">
      <Suspense fallback={<Spinner label="Laster …" />}>
        <VippsMock />
      </Suspense>
    </main>
  );
}
