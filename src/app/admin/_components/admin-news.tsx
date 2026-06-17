"use client";

import { useState } from "react";

import { api } from "@/trpc/react";

const dateFormatter = new Intl.DateTimeFormat("nb-NO", {
  dateStyle: "long",
  timeStyle: "short",
});

export function AdminNews() {
  const utils = api.useUtils();
  const newsQuery = api.news.listAll.useQuery();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(true);

  const createNews = api.news.create.useMutation({
    onSuccess: async () => {
      await utils.news.invalidate();
      setTitle("");
      setContent("");
      setPublished(true);
    },
  });

  const setPublishedMutation = api.news.setPublished.useMutation({
    onSuccess: () => utils.news.invalidate(),
  });

  const deleteNews = api.news.delete.useMutation({
    onSuccess: () => utils.news.invalidate(),
  });

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Ny nyhet</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createNews.mutate({ title, content, published });
          }}
          className="mt-6 flex flex-col gap-4"
        >
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Tittel
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-md border border-black/15 bg-white px-4 py-2.5 font-normal outline-none focus:border-[#13251f]"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold">
            Innhold
            <textarea
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="resize-y rounded-md border border-black/15 bg-white px-4 py-2.5 font-normal outline-none focus:border-[#13251f]"
            />
          </label>

          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publiser med en gang
          </label>

          {createNews.error && (
            <p className="rounded-md bg-[#c55f3b]/10 px-4 py-2.5 text-sm text-[#9c3f1f]">
              {createNews.error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={createNews.isPending}
            className="w-fit rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33] disabled:opacity-60"
          >
            {createNews.isPending ? "Lagrer …" : "Publiser nyhet"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold">
          Publiserte og upubliserte nyheter
        </h2>

        {newsQuery.isLoading ? (
          <p className="mt-4 text-[#4f5a54]">Laster …</p>
        ) : !newsQuery.data?.length ? (
          <p className="mt-4 text-[#4f5a54]">Ingen nyheter enda.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {newsQuery.data.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-black/10 bg-white/70 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{item.title}</h3>
                      {!item.published && (
                        <span className="rounded-full bg-[#c55f3b]/15 px-2.5 py-0.5 text-xs font-semibold text-[#9c3f1f]">
                          Upublisert
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#6f7d72]">
                      {dateFormatter.format(item.createdAt)}
                      {item.author.name ? ` · ${item.author.name}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2 text-sm font-semibold">
                    <button
                      type="button"
                      onClick={() =>
                        setPublishedMutation.mutate({
                          id: item.id,
                          published: !item.published,
                        })
                      }
                      disabled={setPublishedMutation.isPending}
                      className="rounded-full border border-[#13251f]/20 px-4 py-1.5 transition hover:border-[#13251f]/50 disabled:opacity-60"
                    >
                      {item.published ? "Skjul" : "Publiser"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Slette «${item.title}»?`)) {
                          deleteNews.mutate({ id: item.id });
                        }
                      }}
                      disabled={deleteNews.isPending}
                      className="rounded-full px-4 py-1.5 text-[#9c3f1f] transition hover:bg-[#c55f3b]/10 disabled:opacity-60"
                    >
                      Slett
                    </button>
                  </div>
                </div>
                <p className="mt-3 leading-7 whitespace-pre-line text-[#4f5a54]">
                  {item.content}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
