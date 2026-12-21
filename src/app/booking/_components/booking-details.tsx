"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  BOOKING_STATUS_LABELS,
  CANCELLATION_REASON_LABELS,
  CUSTOMER_CANCELLATION_LIMIT_HOURS,
  EXPERIENCES,
  formatNok,
  MAX_PASSENGER_WEIGHT_KG,
} from "@/lib/booking/config";
import {
  formatOsloDate,
  formatOsloDateTime,
  formatOsloTime,
  osloDateKey,
} from "@/lib/booking/oslo-time";
import { api, type RouterOutputs } from "@/trpc/react";

import {
  capitalize,
  Card,
  CONTACT_EMAIL,
  dangerButtonClass,
  ErrorBox,
  errorMessage,
  Eyebrow,
  formatDuration,
  InfoBox,
  inputClass,
  primaryButtonClass,
  remainingLabel,
  secondaryButtonClass,
  Spinner,
  SuccessBox,
  vippsButtonClass,
  zodFieldErrors,
} from "./ui";

export type CustomerBooking = RouterOutputs["booking"]["get"];

type Access = { token: string; email: string };

const STATUS_STYLES: Record<CustomerBooking["status"], string> = {
  PENDING_PAYMENT: "bg-[#f0e8dc] text-[#7a4b12]",
  CONFIRMED: "bg-[#13251f] text-white",
  COMPLETED: "bg-[#13251f]/10 text-[#13251f]",
  CANCELLED: "bg-[#c55f3b]/10 text-[#9c3f1f]",
  PAYMENT_FAILED: "bg-[#c55f3b]/10 text-[#9c3f1f]",
};

const contactLink = (
  <a
    href={`mailto:${CONTACT_EMAIL}`}
    className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
  >
    {CONTACT_EMAIL}
  </a>
);

export function StatusBadge({ status }: { status: CustomerBooking["status"] }) {
  return (
    <span
      className={`inline-flex w-fit rounded-full px-4 py-1.5 text-sm font-semibold ${STATUS_STYLES[status]}`}
    >
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}

export function BookingDetails({
  booking,
  access,
  onChange,
  waitingForVipps,
}: {
  booking: CustomerBooking;
  access: Access;
  onChange: (booking: CustomerBooking) => void;
  waitingForVipps: boolean;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const [panel, setPanel] = useState<"edit" | "reschedule" | "cancel" | null>(
    null,
  );
  const experience = EXPERIENCES[booking.experienceType];
  const canCancelPending = booking.status === "PENDING_PAYMENT";

  function handleChange(next: CustomerBooking, message: string) {
    onChange(next);
    setPanel(null);
    setNotice(message);
  }

  function openPanel(next: typeof panel) {
    setNotice(null);
    setPanel(next);
  }

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Eyebrow>Din booking · {booking.reference}</Eyebrow>
            <h2 className="mt-3 text-2xl leading-tight font-semibold sm:text-3xl">
              {capitalize(formatOsloDateTime(booking.slot.startsAt))}
            </h2>
            <p className="mt-2 text-[#4f5a54]">
              {experience.label} ·{" "}
              {formatDuration(booking.slot.durationMinutes)} · Hokksund flyplass
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        {booking.slot.publicNote && (
          <div className="mt-5">
            <InfoBox>{booking.slot.publicNote}</InfoBox>
          </div>
        )}

        <dl className="mt-6 grid gap-4 border-t border-black/10 pt-6 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Passasjer">
            {booking.passengerName}, {booking.passengerWeightKg} kg
          </Detail>
          <Detail label="Kontaktperson">{booking.contactName}</Detail>
          <Detail label="Kontaktinfo">
            {booking.email}
            <br />
            {booking.phone}
          </Detail>
          <Detail label="Pris">{formatNok(booking.priceOre)}</Detail>
          {booking.comment && (
            <Detail label="Kommentar til piloten" wide>
              <span className="whitespace-pre-line">{booking.comment}</span>
            </Detail>
          )}
        </dl>
      </Card>

      {notice && <SuccessBox>{notice}</SuccessBox>}

      <StatusSection booking={booking} waitingForVipps={waitingForVipps} />

      {booking.status !== "PENDING_PAYMENT" &&
        booking.status !== "PAYMENT_FAILED" && (
          <PaymentSummary booking={booking} />
        )}

      {(booking.canEdit ||
        booking.canReschedule ||
        booking.canCancel ||
        canCancelPending) && (
        <Card>
          <h3 className="text-xl font-semibold">Endre bookingen</h3>
          <div className="mt-4 flex flex-wrap gap-3">
            {booking.canEdit && (
              <button
                type="button"
                onClick={() => openPanel(panel === "edit" ? null : "edit")}
                aria-expanded={panel === "edit"}
                className={secondaryButtonClass}
              >
                Endre opplysninger
              </button>
            )}
            {booking.canReschedule && (
              <button
                type="button"
                onClick={() =>
                  openPanel(panel === "reschedule" ? null : "reschedule")
                }
                aria-expanded={panel === "reschedule"}
                className={secondaryButtonClass}
              >
                Endre tidspunkt
              </button>
            )}
            {(booking.canCancel || canCancelPending) && (
              <button
                type="button"
                onClick={() => openPanel(panel === "cancel" ? null : "cancel")}
                aria-expanded={panel === "cancel"}
                className={secondaryButtonClass}
              >
                {canCancelPending ? "Avbryt bookingen" : "Avbestill"}
              </button>
            )}
          </div>

          {panel === "edit" && (
            <div className="mt-6 border-t border-black/10 pt-6">
              <EditBookingForm
                booking={booking}
                access={access}
                onDone={(next) =>
                  handleChange(next, "Opplysningene er oppdatert.")
                }
                onCancel={() => setPanel(null)}
              />
            </div>
          )}
          {panel === "reschedule" && (
            <div className="mt-6 border-t border-black/10 pt-6">
              <ReschedulePanel
                booking={booking}
                access={access}
                onDone={(next) =>
                  handleChange(
                    next,
                    `Tidspunktet er endret til ${formatOsloDateTime(next.slot.startsAt)}. Du får en bekreftelse på e-post.`,
                  )
                }
                onCancel={() => setPanel(null)}
              />
            </div>
          )}
          {panel === "cancel" && (
            <div className="mt-6 border-t border-black/10 pt-6">
              <CancelPanel
                booking={booking}
                access={access}
                onDone={(next, message) => handleChange(next, message)}
                onCancel={() => setPanel(null)}
              />
            </div>
          )}
        </Card>
      )}

      {booking.status === "CONFIRMED" && booking.cancelKeepsPayment && (
        <InfoBox>
          Det er mindre enn {CUSTOMER_CANCELLATION_LIMIT_HOURS} timer til turen,
          så bookingen kan ikke lenger endres eller flyttes. Du kan fortsatt
          avbestille frem til kl. 20 dagen før, men da gis det ikke refusjon.
          Avlyser vi på grunn av vær, får du hele beløpet tilbake.
        </InfoBox>
      )}
      {booking.status === "CONFIRMED" && !booking.canCancel && (
        <InfoBox>
          Bookingen er låst fra kl. 20 dagen før turen, når vakthavende pilot
          har fått passasjerlisten. Ta kontakt med klubben på {contactLink} hvis
          du ikke kan komme. Avlyser vi på grunn av vær, får du hele beløpet
          tilbake.
        </InfoBox>
      )}

      <p className="text-sm text-[#4f5a54]">
        Spørsmål? Kontakt Seilflygruppa på {contactLink}. Se også{" "}
        <Link
          href="/booking/vilkar"
          className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
        >
          vilkårene
        </Link>
        .
      </p>
    </div>
  );
}

function Detail({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2 lg:col-span-3" : ""}>
      <dt className="text-[#6f7d72]">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}

function StatusSection({
  booking,
  waitingForVipps,
}: {
  booking: CustomerBooking;
  waitingForVipps: boolean;
}) {
  if (booking.status === "PENDING_PAYMENT") {
    return (
      <Card>
        <h3 className="text-xl font-semibold">Betalingen er ikke fullført</h3>
        {waitingForVipps ? (
          <div className="mt-4">
            <Spinner label="Venter på bekreftelse fra Vipps …" />
          </div>
        ) : booking.paymentUrl ? (
          <>
            <p className="mt-3 leading-7 text-[#4f5a54]">
              Plassen er holdt av for deg
              {booking.holdExpiresAt
                ? ` til kl. ${formatOsloTime(booking.holdExpiresAt)}`
                : " en kort stund"}
              . Fullfør betalingen i Vipps for å bekrefte bookingen. Beløpet
              blir bare reservert, og trekkes først når turen er gjennomført.
            </p>
            <a
              href={booking.paymentUrl}
              className={`${vippsButtonClass} mt-5 w-full sm:w-fit`}
            >
              Fullfør betaling i Vipps
            </a>
          </>
        ) : (
          <p className="mt-3 leading-7 text-[#4f5a54]">
            Vi har ikke fått bekreftelse på betalingen ennå. Har du godkjent i
            Vipps, oppdateres statusen i løpet av kort tid – last inn siden på
            nytt om litt. Hvis ikke, kan du{" "}
            <Link
              href="/booking"
              className="font-semibold underline underline-offset-2 hover:text-[#c55f3b]"
            >
              booke på nytt
            </Link>
            .
          </p>
        )}
      </Card>
    );
  }

  if (booking.status === "PAYMENT_FAILED") {
    return (
      <Card>
        <h3 className="text-xl font-semibold">Betalingen ble ikke fullført</h3>
        <p className="mt-3 leading-7 text-[#4f5a54]">
          Betalingen i Vipps ble avbrutt eller gikk ut på tid, så bookingen er
          ikke bekreftet og plassen er frigitt. Ingenting er trukket fra kontoen
          din. Du kan gjerne booke på nytt.
        </p>
        <Link
          href="/booking"
          className={`${primaryButtonClass} mt-5 w-full sm:w-fit`}
        >
          Book på nytt
        </Link>
      </Card>
    );
  }

  if (booking.status === "CANCELLED") {
    return (
      <Card>
        <h3 className="text-xl font-semibold">
          {booking.cancellationReason
            ? CANCELLATION_REASON_LABELS[booking.cancellationReason]
            : "Bookingen er avlyst"}
        </h3>
        {booking.cancelledAt && (
          <p className="mt-2 text-sm text-[#6f7d72]">
            {capitalize(formatOsloDateTime(booking.cancelledAt))}
          </p>
        )}
        {booking.cancellationNote && (
          <p className="mt-3 leading-7 whitespace-pre-line text-[#4f5a54]">
            {booking.cancellationReason === "WEATHER" ||
            booking.cancellationReason === "ADMIN" ? (
              <span className="font-semibold text-[#19201d]">
                Begrunnelse fra klubben:{" "}
              </span>
            ) : null}
            {booking.cancellationNote}
          </p>
        )}
        <p className="mt-3 leading-7 text-[#4f5a54]">
          {booking.cancellationReason === "WEATHER" ||
          booking.cancellationReason === "ADMIN"
            ? "Du får hele beløpet tilbake. Vi håper du vil booke et nytt tidspunkt!"
            : booking.capturedOre > booking.refundedOre
              ? `Bookingen ble avbestilt senere enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer før turen, så beløpet på ${formatNok(booking.capturedOre - booking.refundedOre)} refunderes ikke. Ønsker du å fly en annen dag, er du velkommen til å booke på nytt.`
              : "Ønsker du å fly en annen dag, er du velkommen til å booke på nytt."}
        </p>
        <Link
          href="/booking"
          className={`${primaryButtonClass} mt-5 w-full sm:w-fit`}
        >
          Book nytt tidspunkt
        </Link>
      </Card>
    );
  }

  if (booking.status === "COMPLETED") {
    return (
      <Card>
        <h3 className="text-xl font-semibold">Takk for turen!</h3>
        <p className="mt-3 leading-7 text-[#4f5a54]">
          Turen er gjennomført. Vi håper du fikk en fin opplevelse i luften over
          Hokksund.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="text-xl font-semibold">Bookingen er bekreftet</h3>
      <ul className="mt-4 space-y-3 leading-7 text-[#4f5a54]">
        {[
          "Møt opp på Hokksund flyplass i god tid før avtalt tidspunkt.",
          "Kle deg etter været og ta med solbriller og vann. Unngå løse gjenstander i lommene.",
          "Turen gjennomføres bare når forholdene er trygge. Blir den avlyst på grunn av vær, gir vi beskjed og du får hele beløpet tilbake.",
        ].map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c55f3b]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function PaymentSummary({ booking }: { booking: CustomerBooking }) {
  const { priceOre, capturedOre, refundedOre, cancelledOre, status } = booking;
  const chargedNet = Math.max(0, capturedOre - refundedOre);

  let summary: string;
  if (status === "CONFIRMED") {
    summary =
      capturedOre > 0
        ? `${formatNok(chargedNet)} er trukket via Vipps.`
        : `${formatNok(priceOre)} er reservert i Vipps. Beløpet trekkes først når turen er gjennomført.`;
  } else if (status === "COMPLETED") {
    summary =
      chargedNet > 0
        ? `${formatNok(chargedNet)} er trukket via Vipps.`
        : "Turen er gjennomført.";
  } else {
    const parts: string[] = [];
    if (cancelledOre > 0) {
      parts.push(`Reservasjonen på ${formatNok(cancelledOre)} er frigitt.`);
    }
    if (refundedOre > 0) {
      parts.push(`${formatNok(refundedOre)} er refundert til deg.`);
    }
    if (chargedNet > 0) {
      parts.push(`${formatNok(chargedNet)} er belastet.`);
    }
    summary =
      parts.length > 0
        ? parts.join(" ")
        : "Ingen penger er trukket for denne bookingen.";
  }

  const rows = [
    { label: "Pris", value: priceOre, show: true },
    { label: "Trukket", value: capturedOre, show: capturedOre > 0 },
    { label: "Refundert", value: refundedOre, show: refundedOre > 0 },
    {
      label: "Reservasjon frigitt",
      value: cancelledOre,
      show: cancelledOre > 0,
    },
  ].filter((row) => row.show);

  return (
    <Card>
      <h3 className="text-xl font-semibold">Betaling</h3>
      <p className="mt-3 leading-7 text-[#4f5a54]">{summary}</p>
      <dl className="mt-4 grid max-w-md gap-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-[#6f7d72]">{row.label}</dt>
            <dd className="font-semibold">{formatNok(row.value)}</dd>
          </div>
        ))}
      </dl>
      {(refundedOre > 0 || cancelledOre > 0) && (
        <p className="mt-4 text-xs leading-5 text-[#6f7d72]">
          Det kan ta noen virkedager før beløpet er tilbake på kontoen, avhengig
          av banken din.
        </p>
      )}
    </Card>
  );
}

function EditBookingForm({
  booking,
  access,
  onDone,
  onCancel,
}: {
  booking: CustomerBooking;
  access: Access;
  onDone: (booking: CustomerBooking) => void;
  onCancel: () => void;
}) {
  const [contactName, setContactName] = useState(booking.contactName);
  const [phone, setPhone] = useState(booking.phone);
  const [passengerName, setPassengerName] = useState(booking.passengerName);
  const [weight, setWeight] = useState(String(booking.passengerWeightKg));
  const [comment, setComment] = useState(booking.comment ?? "");
  const [localError, setLocalError] = useState<string | null>(null);

  const update = api.booking.update.useMutation({ onSuccess: onDone });
  const zodMessages = Object.values(zodFieldErrors(update.error));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const weightKg = Number(weight);
        if (
          !Number.isInteger(weightKg) ||
          weightKg < 20 ||
          weightKg > MAX_PASSENGER_WEIGHT_KG
        ) {
          setLocalError(
            `Oppgi vekt i hele kilo (maks ${MAX_PASSENGER_WEIGHT_KG} kg).`,
          );
          return;
        }
        setLocalError(null);
        update.mutate({
          ...access,
          data: {
            contactName: contactName.trim(),
            phone: phone.trim(),
            passengerName: passengerName.trim(),
            passengerWeightKg: weightKg,
            comment: comment.trim() ? comment.trim() : null,
          },
        });
      }}
      className="flex flex-col gap-4"
    >
      <h4 className="font-semibold">Endre opplysninger</h4>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Kontaktperson
          <input
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Telefon
          <input
            type="tel"
            required
            maxLength={20}
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Passasjerens navn
          <input
            type="text"
            required
            maxLength={120}
            value={passengerName}
            onChange={(e) => setPassengerName(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Vekt (kg)
          <input
            type="number"
            inputMode="numeric"
            required
            min={20}
            max={MAX_PASSENGER_WEIGHT_KG}
            step={1}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Kommentar / opplysninger til piloten
        <textarea
          rows={3}
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className={`${inputClass} resize-y`}
        />
      </label>
      <p className="text-xs text-[#6f7d72]">
        E-postadressen kan ikke endres her. Ta kontakt med klubben hvis den må
        endres.
      </p>
      {(localError ?? update.error) && (
        <ErrorBox>
          {localError ??
            (zodMessages.length > 0
              ? zodMessages.join(" ")
              : errorMessage(update.error, "Kunne ikke lagre endringene."))}
        </ErrorBox>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={update.isPending}
          className={primaryButtonClass}
        >
          {update.isPending ? "Lagrer …" : "Lagre endringer"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={secondaryButtonClass}
        >
          Avbryt
        </button>
      </div>
    </form>
  );
}

function CancelPanel({
  booking,
  access,
  onDone,
  onCancel,
}: {
  booking: CustomerBooking;
  access: Access;
  onDone: (booking: CustomerBooking, message: string) => void;
  onCancel: () => void;
}) {
  const pending = booking.status === "PENDING_PAYMENT";
  const keepsPayment = booking.cancelKeepsPayment;
  const cancel = api.booking.cancel.useMutation({
    onSuccess: ({ booking: next, refunded }) => {
      onDone(
        next,
        pending
          ? "Bookingen er avbrutt og plassen er frigitt."
          : keepsPayment
            ? "Bookingen er avbestilt. Beløpet refunderes ikke, og du får en bekreftelse på e-post."
            : refunded
              ? "Bookingen er avbestilt. Det reserverte beløpet frigis i Vipps, og du får en bekreftelse på e-post."
              : `Bookingen er avbestilt, men vi fikk ikke frigitt beløpet automatisk. Vi ordner det manuelt – ta kontakt på ${CONTACT_EMAIL} hvis du ikke har fått pengene tilbake innen noen dager.`,
      );
    },
  });

  return (
    <div
      role="alertdialog"
      aria-labelledby="cancel-title"
      aria-describedby="cancel-description"
      className="flex flex-col gap-4"
    >
      <h4 id="cancel-title" className="font-semibold">
        {pending ? "Vil du avbryte bookingen?" : "Vil du avbestille turen?"}
      </h4>
      <p id="cancel-description" className="leading-7 text-[#4f5a54]">
        {pending
          ? "Plassen frigis, og ingen betaling blir gjennomført."
          : keepsPayment
            ? `Turen ${formatOsloDateTime(booking.slot.startsAt)} blir avbestilt. Det er mindre enn ${CUSTOMER_CANCELLATION_LIMIT_HOURS} timer til turen, så du får ikke pengene tilbake: ${formatNok(booking.priceOre)} trekkes i Vipps. Dette kan ikke angres.`
            : `Turen ${formatOsloDateTime(booking.slot.startsAt)} blir avbestilt, og hele beløpet på ${formatNok(booking.priceOre)} frigis i Vipps. Dette kan ikke angres.`}
      </p>
      {cancel.error && (
        <ErrorBox>
          {errorMessage(cancel.error, "Kunne ikke avbestille bookingen.")}
        </ErrorBox>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => cancel.mutate(access)}
          disabled={cancel.isPending}
          className={dangerButtonClass}
        >
          {cancel.isPending
            ? "Avbestiller …"
            : pending
              ? "Ja, avbryt bookingen"
              : keepsPayment
                ? "Ja, avbestill uten refusjon"
                : "Ja, avbestill"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          autoFocus
          className={secondaryButtonClass}
        >
          Nei, behold bookingen
        </button>
      </div>
    </div>
  );
}

const RESCHEDULE_DAYS = 60;

function ReschedulePanel({
  booking,
  access,
  onDone,
  onCancel,
}: {
  booking: CustomerBooking;
  access: Access;
  onDone: (booking: CustomerBooking) => void;
  onCancel: () => void;
}) {
  const utils = api.useUtils();
  const [range] = useState(() => {
    const from = new Date();
    return {
      from,
      to: new Date(from.getTime() + RESCHEDULE_DAYS * 86_400_000),
    };
  });
  const [targetSlotId, setTargetSlotId] = useState<string | null>(null);

  const availability = api.booking.availability.useQuery(range);
  const reschedule = api.booking.reschedule.useMutation({
    onSuccess: (next) => {
      void utils.booking.availability.invalidate();
      onDone(next);
    },
    onError: () => {
      void utils.booking.availability.invalidate();
    },
  });

  const groups = useMemo(() => {
    const options = (availability.data ?? []).filter(
      (slot) =>
        slot.bookable &&
        slot.id !== booking.slot.id &&
        (booking.experienceType !== "AEROBATIC" || slot.allowAerobatic),
    );
    const map = new Map<string, typeof options>();
    for (const slot of options) {
      const key = osloDateKey(slot.startsAt);
      map.set(key, [...(map.get(key) ?? []), slot]);
    }
    return [...map.values()];
  }, [availability.data, booking.slot.id, booking.experienceType]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (targetSlotId) reschedule.mutate({ ...access, targetSlotId });
      }}
      className="flex flex-col gap-4"
    >
      <fieldset>
        <legend className="font-semibold">Velg nytt tidspunkt</legend>
        <p className="mt-1 text-sm text-[#4f5a54]">
          Ledige tider de neste {RESCHEDULE_DAYS} dagene
          {booking.experienceType === "AEROBATIC"
            ? " der akrobatikk er mulig"
            : ""}
          . Prisen og betalingen blir den samme.
        </p>

        {availability.isPending ? (
          <div className="mt-4">
            <Spinner label="Henter ledige tider …" />
          </div>
        ) : availability.error ? (
          <div className="mt-4">
            <ErrorBox>
              {errorMessage(
                availability.error,
                "Vi klarte ikke å hente ledige tider.",
              )}
            </ErrorBox>
          </div>
        ) : groups.length === 0 ? (
          <div className="mt-4">
            <InfoBox>
              Det er ingen andre ledige tider de neste {RESCHEDULE_DAYS} dagene.
              Ta kontakt på {contactLink} så hjelper vi deg.
            </InfoBox>
          </div>
        ) : (
          <div className="mt-4 flex max-h-[28rem] flex-col gap-4 overflow-y-auto pr-1">
            {groups.map((slots) => (
              <div key={slots[0]!.id}>
                <p className="text-sm font-semibold text-[#6f7d72]">
                  {capitalize(formatOsloDate(slots[0]!.startsAt))}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {slots.map((slot) => (
                    <label
                      key={slot.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm transition ${
                        targetSlotId === slot.id
                          ? "border-[#13251f] bg-white ring-1 ring-[#13251f]"
                          : "border-black/10 bg-white/60 hover:border-[#13251f]/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="targetSlot"
                        value={slot.id}
                        checked={targetSlotId === slot.id}
                        onChange={() => setTargetSlotId(slot.id)}
                        className="h-4 w-4 accent-[#13251f]"
                      />
                      <span className="flex flex-col">
                        <span className="font-semibold">
                          Kl. {formatOsloTime(slot.startsAt)} ·{" "}
                          {formatDuration(slot.durationMinutes)}
                        </span>
                        <span className="text-[#4f5a54]">
                          {remainingLabel(slot.remaining)}
                          {slot.publicNote ? ` · ${slot.publicNote}` : ""}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </fieldset>

      {reschedule.error && (
        <ErrorBox>
          {errorMessage(reschedule.error, "Kunne ikke endre tidspunkt.")}
        </ErrorBox>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={!targetSlotId || reschedule.isPending}
          className={primaryButtonClass}
        >
          {reschedule.isPending ? "Flytter …" : "Bekreft nytt tidspunkt"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={secondaryButtonClass}
        >
          Avbryt
        </button>
      </div>
    </form>
  );
}
