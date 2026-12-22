"use client";

import { useMemo, useState } from "react";

import { EXPERIENCES, formatNok } from "@/lib/booking/config";
import { formatOsloDate, formatOsloDateTime } from "@/lib/booking/oslo-time";
import { api, type RouterOutputs } from "@/trpc/react";
import {
  cardClass,
  dangerButton,
  ErrorBox,
  inputClass,
  labelClass,
  Notice,
  optionalText,
  secondaryButton,
  useNotice,
} from "./shared";

type GiftCard = RouterOutputs["bookingAdmin"]["listGiftCards"][number];
type Status = GiftCard["status"];

const STATUS_LABELS: Record<Status, string> = {
  PENDING_PAYMENT: "Venter på betaling",
  PAID: "Ikke brukt",
  REDEEMED: "Brukt",
  REFUNDED: "Refundert",
  PAYMENT_FAILED: "Betaling ikke fullført",
};

const STATUS_STYLES: Record<Status, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-900",
  PAID: "bg-emerald-100 text-emerald-900",
  REDEEMED: "bg-[#13251f] text-white",
  REFUNDED: "bg-black/5 text-[#4f5a54]",
  PAYMENT_FAILED: "bg-[#c55f3b]/15 text-[#9c3f1f]",
};

type Filter = "open" | "all";

export function GiftCardsPanel() {
  const query = api.bookingAdmin.listGiftCards.useQuery();
  const [filter, setFilter] = useState<Filter>("open");
  const [search, setSearch] = useState("");

  const cards = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((g) => {
      if (filter === "open" && (g.status !== "PAID" || g.expired)) {
        return false;
      }
      if (!term) return true;
      return [
        g.code,
        g.recipientName,
        g.buyerName,
        g.email,
        g.phone,
        g.reference,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [query.data, filter, search]);

  return (
    <section className="flex flex-col gap-4" aria-label="Gavekort">
      <p className="text-sm leading-6 text-[#4f5a54]">
        Gavekort uten fast dato er betalt i Vipps når de kjøpes, og er gyldige i
        ett år. Mottakeren tar kontakt for å avtale tidspunkt og oppgir
        gavekortnummeret. Merk gavekortet som brukt når turen er avtalt, og legg
        mottakeren inn på et tidspunkt i kalenderen hvis ASL skal ha det på
        passasjerlisten.
      </p>
      <div
        className={`${cardClass} grid gap-3 p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:items-end`}
      >
        <label className={labelClass}>
          Søk
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Gavekortnummer, navn, e-post eller telefon"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Vis
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className={inputClass}
          >
            <option value="open">Ikke brukt og gyldige</option>
            <option value="all">Alle gavekort</option>
          </select>
        </label>
      </div>

      {query.error && <ErrorBox>{query.error.message}</ErrorBox>}
      {query.isPending ? (
        <p className="text-sm text-[#6f7d72]">Henter gavekort …</p>
      ) : cards.length === 0 ? (
        <p className={`${cardClass} p-5 text-sm text-[#6f7d72]`}>
          {filter === "open"
            ? "Ingen ubrukte gavekort."
            : "Ingen gavekort funnet."}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {cards.map((g) => (
            <li key={g.id}>
              <GiftCardItem card={g} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function GiftCardItem({ card }: { card: GiftCard }) {
  const utils = api.useUtils();
  const { notice, ok, fail, clear } = useNotice();
  const [redeemNote, setRedeemNote] = useState("");
  const [showRedeem, setShowRedeem] = useState(false);
  const [note, setNote] = useState(card.internalNote ?? "");
  const done = () => utils.bookingAdmin.listGiftCards.invalidate();

  const redeem = api.bookingAdmin.redeemGiftCard.useMutation({
    onSuccess: async () => {
      await done();
      setShowRedeem(false);
      ok("Gavekortet er merket som brukt.");
    },
    onError: fail,
  });
  const unredeem = api.bookingAdmin.unredeemGiftCard.useMutation({
    onSuccess: async () => {
      await done();
      ok("Gavekortet kan brukes igjen.");
    },
    onError: fail,
  });
  const refund = api.bookingAdmin.refundGiftCard.useMutation({
    onSuccess: async () => {
      await done();
      ok("Beløpet er refundert i Vipps, og kjøperen har fått e-post.");
    },
    onError: fail,
  });
  const resend = api.bookingAdmin.resendGiftCard.useMutation({
    onSuccess: () => ok(`Gavekortet er sendt på nytt til ${card.email}.`),
    onError: fail,
  });
  const saveNote = api.bookingAdmin.updateGiftCardNote.useMutation({
    onSuccess: async () => {
      await done();
      ok("Notatet er lagret.");
    },
    onError: fail,
  });
  const sync = api.bookingAdmin.syncGiftCard.useMutation({
    onSuccess: async () => {
      await done();
      ok("Betalingen er hentet på nytt fra Vipps.");
    },
    onError: fail,
  });
  const busy =
    redeem.isPending ||
    unredeem.isPending ||
    refund.isPending ||
    resend.isPending ||
    saveNote.isPending ||
    sync.isPending;

  return (
    <article className={`${cardClass} flex flex-col gap-3 p-4 sm:p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-lg font-semibold tracking-wider">
            {card.code}
          </p>
          <p className="text-sm text-[#4f5a54]">
            {EXPERIENCES[card.experienceType].label} ·{" "}
            {formatNok(card.priceOre)}
          </p>
        </div>
        {card.expired ? (
          <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-900">
            Utløpt
          </span>
        ) : (
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[card.status]}`}
          >
            {STATUS_LABELS[card.status]}
          </span>
        )}
      </div>

      <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        <div>
          <dt className="inline text-[#6f7d72]">Til: </dt>
          <dd className="inline font-semibold">{card.recipientName}</dd>
        </div>
        <div>
          <dt className="inline text-[#6f7d72]">Kjøpt: </dt>
          <dd className="inline">
            {formatOsloDateTime(card.paidAt ?? card.createdAt)}
          </dd>
        </div>
        {card.validUntil && (
          <div>
            <dt className="inline text-[#6f7d72]">Gyldig til og med: </dt>
            <dd
              className={`inline ${card.expired ? "font-semibold text-amber-900" : ""}`}
            >
              {formatOsloDate(card.validUntil)}
            </dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt className="inline text-[#6f7d72]">Kjøper: </dt>
          <dd className="inline">
            {card.buyerName}, tlf {card.phone},{" "}
            <a href={`mailto:${card.email}`} className="underline">
              {card.email}
            </a>
          </dd>
        </div>
        {card.redeemedAt && (
          <div className="sm:col-span-2">
            <dt className="inline text-[#6f7d72]">Brukt: </dt>
            <dd className="inline">
              {formatOsloDate(card.redeemedAt)}
              {card.redeemedNote ? ` – ${card.redeemedNote}` : ""}
            </dd>
          </div>
        )}
        {card.refundedAt && (
          <div className="sm:col-span-2">
            <dt className="inline text-[#6f7d72]">Refundert: </dt>
            <dd className="inline">
              {formatOsloDate(card.refundedAt)} ({formatNok(card.refundedOre)})
            </dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt className="inline text-[#6f7d72]">Referanse: </dt>
          <dd className="inline font-mono text-xs">{card.reference}</dd>
        </div>
      </dl>

      {card.paymentError && <ErrorBox>{card.paymentError}</ErrorBox>}

      <div className="flex flex-wrap gap-2">
        {card.status === "PAID" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setShowRedeem((v) => !v)}
            aria-expanded={showRedeem}
            className={secondaryButton}
          >
            Merk som brukt
          </button>
        )}
        {card.status === "REDEEMED" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => unredeem.mutate({ id: card.id })}
            className={secondaryButton}
          >
            Angre «brukt»
          </button>
        )}
        {(card.status === "PAID" || card.status === "REDEEMED") && (
          <>
            <a
              href={card.url}
              target="_blank"
              rel="noopener"
              className={secondaryButton}
            >
              Åpne gavekortet
            </a>
            <button
              type="button"
              disabled={busy}
              onClick={() => resend.mutate({ id: card.id })}
              className={secondaryButton}
            >
              Send til kjøper på nytt
            </button>
          </>
        )}
        {card.paymentError && (
          <button
            type="button"
            disabled={busy}
            onClick={() => sync.mutate({ id: card.id })}
            className={secondaryButton}
          >
            Hent betaling fra Vipps
          </button>
        )}
        {card.status === "PAID" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (
                window.confirm(
                  `Refundere ${formatNok(card.capturedOre - card.refundedOre)} til ${card.buyerName} i Vipps? Gavekortet ${card.code} kan da ikke brukes.`,
                )
              ) {
                refund.mutate({ id: card.id });
              }
            }}
            className={dangerButton}
          >
            Refunder
          </button>
        )}
      </div>

      {showRedeem && (
        <form
          className="flex flex-col gap-2 border-t border-black/10 pt-3 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            redeem.mutate({ id: card.id, note: optionalText(redeemNote) });
          }}
        >
          <label className={`${labelClass} flex-1`}>
            Notat (valgfritt)
            <input
              value={redeemNote}
              onChange={(e) => setRedeemNote(e.target.value)}
              placeholder="F.eks. Avtalt lørdag 16. mai kl. 12"
              maxLength={500}
              className={inputClass}
            />
          </label>
          <button type="submit" disabled={busy} className={secondaryButton}>
            Lagre som brukt
          </button>
        </form>
      )}

      <form
        className="flex flex-col gap-2 border-t border-black/10 pt-3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          saveNote.mutate({ id: card.id, note: optionalText(note) });
        }}
      >
        <label className={`${labelClass} flex-1`}>
          Internt notat
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={2000}
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          disabled={busy || note === (card.internalNote ?? "")}
          className={secondaryButton}
        >
          Lagre notat
        </button>
      </form>

      <Notice notice={notice} onClose={clear} />
    </article>
  );
}
