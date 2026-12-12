"use client";

import { useState } from "react";

import { api } from "@/trpc/react";

import {
  ErrorBox,
  errorMessage,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  SuccessBox,
} from "./ui";

/** Sends the customer an e-mail with management links for their bookings. */
export function FindBookingForm({
  initialEmail = "",
  variant = "primary",
}: {
  initialEmail?: string;
  variant?: "primary" | "secondary";
}) {
  const [email, setEmail] = useState(initialEmail);
  const resend = api.booking.resendLinks.useMutation();

  if (resend.isSuccess) {
    return (
      <SuccessBox>
        Hvis vi finner bookinger på denne adressen, sender vi deg en e-post med
        lenker.
      </SuccessBox>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        resend.mutate({ email: email.trim() });
      }}
      className="flex flex-col gap-4"
    >
      <label className="flex flex-col gap-2 text-sm font-semibold">
        E-postadressen du brukte da du booket
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </label>
      {resend.error && (
        <ErrorBox>
          {errorMessage(resend.error, "Skriv inn en gyldig e-postadresse.")}
        </ErrorBox>
      )}
      <button
        type="submit"
        disabled={resend.isPending}
        className={`${
          variant === "primary" ? primaryButtonClass : secondaryButtonClass
        } w-full sm:w-fit`}
      >
        {resend.isPending ? "Sender …" : "Send meg lenke på e-post"}
      </button>
    </form>
  );
}
