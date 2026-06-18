import { type AirfieldStatus } from "@/server/api/routers/fleet";

const STATUS_CONFIG: Record<
  AirfieldStatus,
  { label: string; dot: string; text: string; bg: string; border: string }
> = {
  open: {
    label: "Åpen",
    dot: "bg-[#2f8a5b]",
    text: "text-[#1f5e3d]",
    bg: "bg-[#2f8a5b]/8",
    border: "border-[#2f8a5b]/25",
  },
  restricted: {
    label: "Åpen, med restriksjoner",
    dot: "bg-[#c08a2d]",
    text: "text-[#7a5212]",
    bg: "bg-[#c08a2d]/10",
    border: "border-[#c08a2d]/30",
  },
  closed: {
    label: "Stengt",
    dot: "bg-[#c0392b]",
    text: "text-[#8f2a1d]",
    bg: "bg-[#c0392b]/8",
    border: "border-[#c0392b]/25",
  },
};

export function AirfieldStatusBadge({
  status,
}: {
  status: AirfieldStatus | null;
}) {
  if (!status) {
    return (
      <div className="mt-7 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-5 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#6f7d72]" />
        <span className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
          Status nå
        </span>
        <span className="text-sm font-semibold text-[#4f5a54]">
          Utilgjengelig
        </span>
      </div>
    );
  }

  const config = STATUS_CONFIG[status];

  return (
    <div
      className={`mt-7 inline-flex items-center gap-3 rounded-full border px-5 py-2.5 ${config.bg} ${config.border}`}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${config.dot}`}
        />
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${config.dot}`}
        />
      </span>
      <span className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
        Status nå
      </span>
      <span className={`text-sm font-semibold ${config.text}`}>
        {config.label}
      </span>
    </div>
  );
}
