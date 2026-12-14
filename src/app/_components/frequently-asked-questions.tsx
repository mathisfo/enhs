import { type ReactNode } from "react";

export type FrequentlyAskedQuestion = {
  question: string;
  answer: ReactNode;
};

type FrequentlyAskedQuestionsProps = {
  eyebrow?: string;
  heading: string;
  intro?: string;
  questions: FrequentlyAskedQuestion[];
  sectionId?: string;
};

/**
 * Spørsmål og svar som publikum ofte sender til klubben på e-post.
 * Bruker <details> slik at listen fungerer uten klient-JavaScript.
 */
export function FrequentlyAskedQuestions({
  eyebrow = "Ofte stilte spørsmål",
  heading,
  intro,
  questions,
  sectionId = "sporsmal",
}: FrequentlyAskedQuestionsProps) {
  return (
    <section
      id={sectionId}
      className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-24"
    >
      <div>
        <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
          {eyebrow}
        </p>
        <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
          {heading}
        </h2>
        {intro && <p className="mt-6 leading-7 text-[#4f5a54]">{intro}</p>}
      </div>
      <div className="divide-y divide-black/10 overflow-hidden rounded-lg border border-black/10 bg-white/70">
        {questions.map((faqEntry) => (
          <details key={faqEntry.question} className="group px-5 py-4 sm:px-6">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-[#19201d] [&::-webkit-details-marker]:hidden">
              <span>{faqEntry.question}</span>
              <span
                aria-hidden
                className="mt-0.5 shrink-0 text-xl leading-none text-[#c55f3b] transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="mt-3 leading-7 text-[#4f5a54]">
              {faqEntry.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
