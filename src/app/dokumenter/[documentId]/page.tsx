import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getInstructionDocumentById,
  getInstructionDocumentFormat,
  getInstructionDocumentId,
  instructionDocuments,
} from "@/app/_components/instruction-documents";
import { SiteHeader } from "@/app/_components/site-header";

export function generateStaticParams() {
  return instructionDocuments.map((document) => ({
    documentId: getInstructionDocumentId(document),
  }));
}

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  const { documentId } = await params;
  const document = getInstructionDocumentById(documentId);

  if (!document) {
    notFound();
  }

  const format = getInstructionDocumentFormat(document);

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto max-w-7xl px-5 pt-10 pb-10 sm:px-8 lg:pt-14 lg:pb-12">
        <div className="max-w-4xl">
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Dokumenter
          </p>
          <h1 className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl">
            {document.title}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-[#4f5a54]">
            {document.description}
          </p>
          <p className="mt-4 text-sm font-semibold tracking-[0.16em] text-[#6f7d72] uppercase">
            {document.code} · Rev. {document.revision}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 text-sm font-semibold">
            <Link
              href="/dokumenter"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Til dokumentoversikt
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 sm:px-8 lg:grid-cols-[0.55fr_1.45fr] lg:pb-24">
        <div className="lg:pt-2">
          <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
            Innhold
          </p>
        </div>

        <div className="rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm sm:p-8">
          {document.content ? (
            <ul className="space-y-4 text-[#4f5a54]">
              {document.content.map((item) => (
                <li key={item} className="flex gap-3 leading-7">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-5 leading-7 text-[#4f5a54]">
              <p>{document.description}</p>
              <p>
                Dette dokumentet ligger som {format.toLowerCase()} i
                originalkilden. Bruk knappen over for å åpne originaldokumentet.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
