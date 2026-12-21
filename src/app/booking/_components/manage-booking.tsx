"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { api } from "@/trpc/react";

import { BookingDetails, type CustomerBooking } from "./booking-details";
import { FindBookingForm } from "./find-booking-form";
import {
  BOOKING_EMAIL_STORAGE_KEY,
  Card,
  CONTACT_EMAIL,
  ErrorBox,
  errorMessage,
  InfoBox,
  inputClass,
  primaryButtonClass,
  Spinner,
} from "./ui";

const POLL_INTERVAL_MS = 2000;
const POLL_MAX_ATTEMPTS = 30;

function readStorage(storage: "local" | "session", key: string) {
  try {
    const target =
      storage === "local" ? window.localStorage : window.sessionStorage;
    return target.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(
  storage: "local" | "session",
  key: string,
  value: string | null,
) {
  try {
    const target =
      storage === "local" ? window.localStorage : window.sessionStorage;
    if (value === null) target.removeItem(key);
    else target.setItem(key, value);
  } catch {
    // Storage can be unavailable (e.g. private mode); nothing to remember then.
  }
}

export function ManageBooking() {
  const params = useSearchParams();
  const token = params.get("token");
  const fromVipps = params.get("fra") === "vipps";

  if (!token) {
    return (
      <Card className="max-w-2xl">
        <h2 className="text-2xl font-semibold">Finn bookingen din</h2>
        <p className="mt-3 leading-7 text-[#4f5a54]">
          Du administrerer bookingen via lenken i e-posten du fikk da du booket.
          Finner du den ikke? Skriv inn e-postadressen din, så sender vi lenken
          på nytt.
        </p>
        <div className="mt-6">
          <FindBookingForm />
        </div>
      </Card>
    );
  }

  return <TokenAccess key={token} token={token} fromVipps={fromVipps} />;
}

function TokenAccess({
  token,
  fromVipps,
}: {
  token: string;
  fromVipps: boolean;
}) {
  const sessionKey = `dfk-booking-verified:${token}`;
  const utils = api.useUtils();
  const [ready, setReady] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  // True while the e-mail was filled in for the customer rather than typed, so
  // a wrong guess shows the plain form instead of an error.
  const [autoFilled, setAutoFilled] = useState(false);

  useEffect(() => {
    const verified = readStorage("session", sessionKey);
    if (verified) {
      setEmail(verified);
      setEmailInput(verified);
    } else {
      const remembered = readStorage("local", BOOKING_EMAIL_STORAGE_KEY) ?? "";
      setEmailInput(remembered);
      // Back from Vipps in the browser that made the booking: open it with
      // the e-mail typed in the booking form instead of asking again.
      if (fromVipps && remembered) {
        setEmail(remembered);
        setAutoFilled(true);
      }
    }
    setReady(true);
  }, [sessionKey, fromVipps]);

  const access = email ? { token, email } : null;
  const query = api.booking.get.useQuery(access ?? { token, email: "" }, {
    enabled: !!access,
    retry: false,
  });
  const booking = access && !query.error ? query.data : undefined;
  // A wrong remembered e-mail is not the customer's mistake; just ask.
  const showLinkError = !!access && !!query.error && !autoFilled;

  useEffect(() => {
    if (!email) return;
    if (query.data) {
      writeStorage("session", sessionKey, email);
      writeStorage("local", BOOKING_EMAIL_STORAGE_KEY, email);
    } else if (query.error) {
      writeStorage("session", sessionKey, null);
    }
  }, [email, query.data, query.error, sessionKey]);

  // After returning from Vipps the callback may not have arrived yet, so poll
  // the payment status for a while.
  const [pollTimedOut, setPollTimedOut] = useState(false);
  const refresh = api.booking.refreshPayment.useMutation();
  const refreshRef = useRef(refresh.mutateAsync);
  refreshRef.current = refresh.mutateAsync;
  const isPending = booking?.status === "PENDING_PAYMENT";
  const shouldPoll = fromVipps && !!access && isPending && !pollTimedOut;

  useEffect(() => {
    if (!shouldPoll || !access) return;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;

    const tick = async () => {
      attempts += 1;
      try {
        const view = await refreshRef.current(access);
        if (cancelled) return;
        utils.booking.get.setData(access, view);
        if (view.status !== "PENDING_PAYMENT") return;
      } catch {
        if (cancelled) return;
      }
      if (attempts >= POLL_MAX_ATTEMPTS) {
        setPollTimedOut(true);
        return;
      }
      timer = setTimeout(() => void tick(), POLL_INTERVAL_MS);
    };
    timer = setTimeout(() => void tick(), 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // `access` is derived from token/email; restarting on those is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldPoll, token, email, utils]);

  if (!ready) return <Spinner label="Laster …" />;

  if (access && query.isPending) {
    return <Spinner label="Henter bookingen …" />;
  }

  if (access && booking) {
    return (
      <div className="flex flex-col gap-5">
        {fromVipps && pollTimedOut && isPending && (
          <InfoBox>
            Vi har ikke fått bekreftelse fra Vipps ennå. Har du godkjent
            betalingen, oppdateres bookingen i løpet av kort tid – last inn
            siden på nytt om litt. Ta kontakt på {CONTACT_EMAIL} hvis det ikke
            ordner seg.
          </InfoBox>
        )}
        <BookingDetails
          booking={booking}
          access={access}
          waitingForVipps={shouldPoll}
          onChange={(next: CustomerBooking) =>
            utils.booking.get.setData(access, next)
          }
        />
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <Card>
        <h2 className="text-2xl font-semibold">Bekreft e-postadressen din</h2>
        <p className="mt-3 leading-7 text-[#4f5a54]">
          Av hensyn til personvern må du oppgi e-postadressen du brukte da du
          booket for å se og endre bookingen.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = emailInput.trim();
            if (!value) return;
            setAutoFilled(false);
            if (value === email) void query.refetch();
            else setEmail(value);
          }}
          className="mt-6 flex flex-col gap-4"
        >
          <label className="flex flex-col gap-2 text-sm font-semibold">
            E-post
            <input
              type="email"
              required
              autoComplete="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className={inputClass}
            />
          </label>
          {showLinkError && (
            <ErrorBox>
              {errorMessage(
                query.error,
                "Vi klarte ikke å hente bookingen. Prøv igjen.",
              )}
            </ErrorBox>
          )}
          <button
            type="submit"
            disabled={query.isFetching}
            className={`${primaryButtonClass} w-full sm:w-fit`}
          >
            {query.isFetching ? "Henter …" : "Vis bookingen"}
          </button>
        </form>
      </Card>

      {showLinkError && (
        <Card>
          <h2 className="text-xl font-semibold">Fungerer ikke lenken?</h2>
          <p className="mt-3 leading-7 text-[#4f5a54]">
            Lenken kan være utløpt eller erstattet av en nyere. Vi kan sende deg
            en ny lenke til e-postadressen du booket med.
          </p>
          <div className="mt-6">
            <FindBookingForm initialEmail={email ?? ""} variant="secondary" />
          </div>
        </Card>
      )}
    </div>
  );
}
