import { type RouterOutputs } from "@/trpc/react";

type NewsItem = RouterOutputs["news"]["list"]["items"][number];

const dateFormatter = new Intl.DateTimeFormat("nb-NO", { dateStyle: "long" });

export function NewsFeed({
  items,
  emptyText = "Ingen nyheter er publisert enda.",
}: {
  items: NewsItem[];
  emptyText?: string;
}) {
  if (!items.length) {
    return <p className="text-[#4f5a54]">{emptyText}</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {items.map((item) => (
        <article
          key={item.id}
          className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8"
        >
          <p className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
            {dateFormatter.format(item.createdAt)}
            {item.author.name ? ` · ${item.author.name}` : ""}
          </p>
          <h3 className="mt-3 text-2xl leading-tight font-semibold">
            {item.title}
          </h3>
          <p className="mt-4 leading-7 whitespace-pre-line text-[#4f5a54]">
            {item.content}
          </p>
        </article>
      ))}
    </div>
  );
}
