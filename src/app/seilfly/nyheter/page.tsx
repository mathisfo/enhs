import { type Metadata } from "next";
import Link from "next/link";

import { NewsFeed } from "@/app/_components/news-feed";
import { SiteHeader } from "@/app/_components/site-header";
import { api } from "@/trpc/server";

export const metadata: Metadata = {
  title: "Nyheter – Seilfly | Drammen Flyklubb",
  description: "Nyheter fra seilflygruppa i Drammen Flyklubb.",
};

export default async function GlidingNewsPage() {
  const { items } = await api.news.list({ pageSize: 50 });

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <SiteHeader />

      <section className="mx-auto max-w-3xl px-5 pt-12 pb-8 sm:px-8 lg:pt-20">
        <Link
          href="/seilfly"
          className="text-sm font-semibold tracking-[0.18em] text-[#6f7d72] uppercase transition hover:text-[#19201d]"
        >
          ← Seilfly
        </Link>
        <p className="mt-6 text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
          Siste nytt
        </p>
        <h1 className="mt-4 text-5xl leading-[1.02] font-semibold sm:text-6xl">
          Nyheter fra seilflygruppa
        </h1>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-20 sm:px-8 lg:pb-28">
        <NewsFeed items={items} />
      </section>
    </main>
  );
}
