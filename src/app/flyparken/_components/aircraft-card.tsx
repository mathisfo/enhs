import Image from "next/image";

import { type AircraftStatus } from "@/server/api/routers/fleet";

export const STATUS_CONFIG: Record<
  AircraftStatus,
  { label: string; dot: string; text: string; pill: string }
> = {
  ok: {
    label: "OK",
    dot: "bg-[#2f8a5b]",
    text: "text-[#1f5e3d]",
    pill: "bg-[#2f8a5b]/12",
  },
  anmerkning: {
    label: "Anmerkning",
    dot: "bg-[#c08a2d]",
    text: "text-[#7a5212]",
    pill: "bg-[#c08a2d]/15",
  },
  grounded: {
    label: "Grounded",
    dot: "bg-[#c0392b]",
    text: "text-[#8f2a1d]",
    pill: "bg-[#c0392b]/12",
  },
};

// Registration → photo in /public. Keys are uppercase to match the MyWebLog
// registrations; values keep the exact filename (case-sensitive on Vercel).
const AIRCRAFT_PHOTOS: Record<string, string> = {
  "LN-ACF": "/ln-acf.jpg",
  "LN-DFM": "/ln-dfm.jpg",
  "LN-GCJ": "/ln-gcj.jpg",
  "LN-GGV": "/ln-ggv.jpg",
  "LN-GHC": "/ln-ghc.jpeg",
  "LN-YDM": "/ln-ydm.JPG",
  "LN-YDS": "/ln-yds.jpg",
  "LN-GCM": "/ln-gcm.jpg",
};

function PlaneGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    </svg>
  );
}

export function AircraftCard({
  registration,
  status,
}: {
  registration: string;
  status: AircraftStatus;
}) {
  const config = STATUS_CONFIG[status];
  const photo = AIRCRAFT_PHOTOS[registration];

  return (
    <article className="group overflow-hidden rounded-lg border border-black/10 bg-white/70 transition hover:-translate-y-0.5 hover:border-black/20 hover:shadow-sm">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#ece7dd]">
        {photo ? (
          <Image
            src={photo}
            alt={`${registration} – Drammen Flyklubb`}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid h-full place-items-center">
            <PlaneGlyph className="h-16 w-16 rotate-12 text-black/10" />
          </div>
        )}
      </div>

      <div className="flex items-start justify-between gap-4 p-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
            Registrering
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight">
            {registration}
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${config.pill} ${config.text}`}
        >
          <span className={`h-2 w-2 rounded-full ${config.dot}`} />
          {config.label}
        </span>
      </div>
    </article>
  );
}
