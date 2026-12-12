import type { ReactNode } from "react";

export const CONTACT_EMAIL = "seilfly.drammenflyklubb@gmail.com";
export const BOOKING_EMAIL_STORAGE_KEY = "dfk-booking-email";

export const inputClass =
  "w-full rounded-md border border-black/15 bg-white px-4 py-2.5 text-base font-normal outline-none focus:border-[#13251f] focus:ring-2 focus:ring-[#13251f]/15 disabled:bg-black/5 disabled:text-[#6f7d72]";

export const primaryButtonClass =
  "inline-flex items-center justify-center rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33] disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-full border border-[#13251f]/20 px-6 py-3 text-sm font-semibold text-[#19201d] transition hover:border-[#13251f]/50 disabled:cursor-not-allowed disabled:opacity-60";

export const dangerButtonClass =
  "inline-flex items-center justify-center rounded-full bg-[#c55f3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a84d2e] disabled:cursor-not-allowed disabled:opacity-60";

export const vippsButtonClass =
  "inline-flex items-center justify-center rounded-full bg-[#ff5b24] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e94e1b] disabled:cursor-not-allowed disabled:opacity-60";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm sm:p-8 ${className}`}
    >
      {children}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
      {children}
    </p>
  );
}

export function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-md bg-[#c55f3b]/10 px-4 py-3 text-sm leading-6 text-[#9c3f1f]"
    >
      {children}
    </div>
  );
}

export function SuccessBox({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="rounded-md bg-[#13251f]/8 px-4 py-3 text-sm leading-6 text-[#13251f]"
    >
      {children}
    </div>
  );
}

export function InfoBox({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md bg-[#f0e8dc] px-4 py-3 text-sm leading-6 text-[#4f5a54]">
      {children}
    </div>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 text-sm text-[#4f5a54]"
    >
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-[#13251f]/20 border-t-[#13251f]"
      />
      {label}
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} className="block text-sm font-normal text-[#9c3f1f]">
      {message}
    </span>
  );
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} t` : `${hours} t ${rest} min`;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function remainingLabel(remaining: number): string {
  return remaining === 1 ? "1 ledig plass" : `${remaining} ledige plasser`;
}

/** Extracts zod field errors from a tRPC error, keyed by input field. */
export function zodFieldErrors(error: unknown): Record<string, string> {
  const data = (error as { data?: { zodError?: unknown } } | null)?.data;
  const zodError = data?.zodError as
    | { fieldErrors?: Record<string, string[] | undefined> }
    | null
    | undefined;
  const result: Record<string, string> = {};
  for (const [key, messages] of Object.entries(zodError?.fieldErrors ?? {})) {
    if (messages?.[0]) result[key] = messages[0];
  }
  return result;
}

/** A user-facing message for a tRPC error; hides raw zod JSON. */
export function errorMessage(error: unknown, fallback: string): string {
  if (Object.keys(zodFieldErrors(error)).length > 0) {
    return "Noen felt er ikke riktig utfylt. Se markeringene i skjemaet.";
  }
  const message = (error as { message?: unknown } | null)?.message;
  if (typeof message === "string" && message && !message.startsWith("[")) {
    return message;
  }
  return fallback;
}
