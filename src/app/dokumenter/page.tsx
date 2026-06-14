import { InstructionDocumentsTable } from "@/app/_components/instruction-documents";
import { SiteHeader } from "@/app/_components/site-header";

export default function DocumentsPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pt-20 lg:pb-24">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            For piloter
          </p>
          <h1 className="max-w-4xl text-5xl leading-[0.98] font-semibold sm:text-7xl lg:text-8xl">
            Dokumenter
          </h1>
        </div>
        <div className="max-w-2xl lg:pb-2">
          <p className="text-lg leading-8 text-[#4f5a54]">
            Samlet oversikt over instrukser og dokumenter for Hokksund flyplass,
            motorfly og seilfly. Sjekk alltid siste gjeldende dokument før
            flyging.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
        <InstructionDocumentsTable />
      </section>
    </main>
  );
}
