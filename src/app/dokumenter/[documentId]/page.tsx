import Link from "next/link";
import { notFound } from "next/navigation";

import {
  type ContentNode,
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

/**
 * Renders the document content recursively. Top-level points get the orange
 * bullet; nested points are indented under a left rule so sub-lists (opening
 * hours, before/after-hours rules) flow naturally.
 */
function ContentBlocks({
  nodes,
  depth = 0,
}: {
  nodes: ContentNode[];
  depth?: number;
}) {
  if (depth === 0) {
    return (
      <ul className="space-y-4 text-[#4f5a54]">
        {nodes.map((node) => {
          const text = typeof node === "string" ? node : node.text;
          const children = typeof node === "string" ? undefined : node.children;
          return (
            <li key={text} className="flex gap-3 leading-7">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
              <div className="flex-1">
                <p
                  className={
                    children ? "font-medium text-[#19201d]" : undefined
                  }
                >
                  {text}
                </p>
                {children && <ContentBlocks nodes={children} depth={1} />}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="mt-3 space-y-2 border-l-2 border-black/10 pl-4 text-[#4f5a54]">
      {nodes.map((node) => {
        const text = typeof node === "string" ? node : node.text;
        const children = typeof node === "string" ? undefined : node.children;
        return (
          <div key={text} className="leading-7">
            <p className={children ? "font-medium text-[#19201d]" : undefined}>
              {text}
            </p>
            {children && <ContentBlocks nodes={children} depth={depth + 1} />}
          </div>
        );
      })}
    </div>
  );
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
            {format !== "HTML" && (
              <a
                href={document.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#13251f] px-6 py-3 text-white transition hover:bg-[#273a33]"
              >
                Åpne {format === "PDF" ? "PDF" : "dokument"} i ny fane
              </a>
            )}
            <Link
              href="/dokumenter"
              className="rounded-full border border-[#13251f]/20 px-6 py-3 text-[#19201d] transition hover:border-[#13251f]/50"
            >
              Til dokumentoversikt
            </Link>
          </div>
        </div>
      </section>

      {document.content && (
        <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 sm:px-8 lg:grid-cols-[0.55fr_1.45fr] lg:pb-24">
          <div className="lg:pt-2">
            <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Innhold
            </p>
          </div>

          <div className="rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm sm:p-8">
            <ContentBlocks nodes={document.content} />
          </div>
        </section>
      )}
    </main>
  );
}
