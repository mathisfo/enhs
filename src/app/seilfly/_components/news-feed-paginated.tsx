"use client";

import { keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";

import { NewsFeed } from "@/app/_components/news-feed";
import { api } from "@/trpc/react";

const PAGE_SIZE = 3;

export function SeilflyNewsFeed() {
  const [page, setPage] = useState(1);

  const newsQuery = api.news.list.useQuery(
    { page, pageSize: PAGE_SIZE },
    { placeholderData: keepPreviousData },
  );

  if (newsQuery.isLoading) {
    return <p className="text-[#4f5a54]">Laster nyheter …</p>;
  }

  const total = newsQuery.data?.total ?? 0;
  const items = newsQuery.data?.items ?? [];
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div
        className={
          newsQuery.isPlaceholderData ? "opacity-60 transition" : "transition"
        }
        aria-busy={newsQuery.isFetching}
      >
        <NewsFeed items={items} />
      </div>

      {pageCount > 1 && (
        <div className="mt-8 flex items-center justify-between gap-4 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-full border border-[#13251f]/20 px-5 py-2.5 transition hover:border-[#13251f]/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Forrige
          </button>
          <span className="text-[#6f7d72]">
            Side {page} av {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            disabled={page >= pageCount}
            className="rounded-full border border-[#13251f]/20 px-5 py-2.5 transition hover:border-[#13251f]/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Neste
          </button>
        </div>
      )}
    </div>
  );
}
