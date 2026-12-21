# Booking av opplevelsesturer med seilfly

Kunder booker en opplevelsestur i en kalender (`/booking`), betaler med Vipps og
administrerer bookingen selv via en lenke med token + e-postadresse. Bookingadministratorer
(brukere med rollen `ADMIN`) frigir slots og følger opp i `/admin/booking`. Vakthavende
pilot – én eller flere ASLer (ansvarlig seilflyger) – får e-post ved hver endring.

## Roller og flyt

| Rolle                    | Hva de gjør                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Booker**               | Velger dag og tidspunkt i kalenderen, velger tur (standard / akrobatikk), fyller inn kontakt- og passasjeropplysninger, godtar vilkår og betaler med Vipps. Får e-post med lenke til `/booking/administrer?token=…` og må oppgi e-postadressen sin for å åpne bookingen. Kan endre opplysninger/kommentar, flytte til et annet ledig tidspunkt og avbestille med full refusjon **mer enn 24 timer før**. Har man mistet lenken, kan man få den tilsendt på nytt. |
| **Bookingadministrator** | Frigir slots (dato, ett eller flere klokkeslett, varighet, kapasitet, akrobatikk tillatt, én eller flere vakthavende ASLer). Ser alle bookinger i kalender og liste. Bekrefter at et slot er **gjennomført** (betalingen trekkes), eller **avlyser pga. vær** (alle bookinger refunderes og varsles). Kan også avlyse, flytte, fullføre og refundere enkeltbookinger.                                                                                            |
| **Vakthavende pilot**    | Må være ASL. Velges blant medlemmene i ASL-gruppen i MyWebLog; ett slot (og dermed hver booking på det) kan ha flere ASLer. Hver ASL får egen e-post når slots opprettes, ved ny/endret/flyttet/avlyst booking, når de legges til/fjernes og dagen før, alltid med full oppdatert dagsoversikt (passasjer, vekt, kontaktinfo, kommentar). Admin kan også sende oversikten manuelt.                                                                               |

## Betaling (Vipps MobilePay ePayment)

Vipps krever at beløpet ikke trekkes før tjenesten er levert. Derfor:

1. Ved booking opprettes en Vipps-betaling. Plassen holdes i 15 minutter mens kunden betaler.
2. Når kunden godkjenner, **reserveres** beløpet og bookingen blir _Bekreftet_.
3. Når admin trykker **Bekreft gjennomført** på slot-et, **trekkes** (capture) beløpet.
4. Ved avbestilling/værvarsel **frigis** reservasjonen (cancel), eller **refunderes** et allerede
   trukket beløp.

Status hentes alltid fra Vipps (webhook + polling på returside + daglig cron), aldri fra
nettleseren. Feiler et trekk eller en refusjon, markeres bookingen med «Trenger oppfølging» i
admin, der det kan prøves på nytt.

> Kortreservasjoner er bare garantert en begrenset periode (typisk 7 dager for Visa, 30 for
> Mastercard; se `captureGuaranteedUntil` på bookingen). For turer langt frem i tid kan trekket
> derfor feile og må følges opp manuelt.

Uten Vipps-nøkler i utvikling brukes en **simulert Vipps** (`/booking/vipps-mock`). I produksjon
må nøklene være satt, ellers kan det ikke bookes.

## Oppsett

1. Kjør migrasjonen: `npm run db:migrate` (skjer også automatisk i `npm run build`/`start`).
   Preview-bygg på Vercel (`VERCEL_ENV=preview`) hopper over migrasjonen, slik at en åpen PR
   ikke endrer databasen før den er merget.
2. Sett miljøvariabler (se `.env.example`):
   - `APP_URL` – offentlig URL, brukes i e-postlenker og som Vipps `returnUrl`.
   - `BOOKING_TOKEN_SECRET` – signerer administrasjonslenker (faller tilbake til `AUTH_SECRET`).
     Bytter du den, slutter alle eksisterende lenker å virke.
   - `VIPPS_CLIENT_ID`, `VIPPS_CLIENT_SECRET`, `VIPPS_SUBSCRIPTION_KEY`,
     `VIPPS_MERCHANT_SERIAL_NUMBER`, `VIPPS_ENVIRONMENT` (`test`/`production`) – nøkler for
     salgsstedet fra portal.vippsmobilepay.com.
   - `RESEND_API_KEY`, `EMAIL_FROM` – e-post via [Resend](https://resend.com) (avsenderdomenet må
     være verifisert). Uten nøkkel logges e-post til konsollen i utvikling.
   - `BOOKING_ADMIN_EMAIL` (valgfri) – får kopi av alle pilotvarsler.
   - `MY_WEBLOG_CLIENT_ID`, `MY_WEBLOG_CLIENT_SECRET` – MyWebLog API v5 (se under), brukes til å
     hente ASLer og til Flyparken. `MY_WEBLOG_ASL_GROUP_ID` – id på ASL-gruppen i MyWebLog
     (standard `853`, «Seil Instruktører»).
   - `CRON_SECRET` – beskytter `/api/cron/booking`.
3. Registrer Vipps-webhook (én gang per miljø) og lagre hemmeligheten som `VIPPS_WEBHOOK_SECRET`:
   ```bash
   npm run vipps:webhook -- register https://enhs.no/api/vipps/webhook
   npm run vipps:webhook -- list
   ```
4. Cron: `vercel.json` kjører `/api/cron/booking` daglig kl. 16:00 UTC (påminnelser for neste dag
   til kunder og piloter, og avstemming av ubetalte bookinger). Andre plattformer: kall
   `GET /api/cron/booking` med `Authorization: Bearer $CRON_SECRET`.

## Regler (endres i `src/lib/booking/config.ts`)

- Priser: standard 2 000 kr, akrobatikk 4 000 kr (prisen lagres på bookingen ved bestilling).
- Avbestilling med full refusjon: mer enn 24 timer før. Kunden kan også flytte bookingen innenfor
  samme frist.
- Booking stenger 3 timer før start. Maks passasjervekt 105 kg.
- Et slot har kapasitet 1 som standard (kan endres per slot).
- Avlysning pga. vær eller av klubben gir alltid full refusjon. Ved no-show velger admin selv om
  beløpet trekkes eller refunderes.
- Alle tider vises og registreres i Europe/Oslo.

## Vakthavende ASL fra MyWebLog

`src/server/myweblog/asl.ts` bygger ASL-listen i to steg:

1. `GET /main/v5/user-groups/853?include=users` – de aktive medlemmene i ASL-gruppen
   («Seil Instruktører», kan overstyres med `MY_WEBLOG_ASL_GROUP_ID`).
2. `GET /main/v5/users/{id}?include=email,phone` for hvert medlem (fire om gangen), fordi
   gruppen bare gir id og navn. Slik leses ikke kontaktinfo om resten av klubbens medlemmer.

E-post er første adresse MyWebLog ikke har merket som ugyldig, og telefon er
`phone.mobile.e164`. Listen caches i 10 minutter og kan oppdateres fra admin.

- Bare ASLer med e-post i MyWebLog kan velges. Nye piloter på et slot valideres mot listen på
  serveren; piloter som allerede står på et slot beholdes selv om de senere går ut av gruppen.
- Er MyWebLog ikke konfigurert eller nede, vises tidligere brukte piloter og admin kan legge inn
  pilot manuelt (med en advarsel), slik at frigiving av slots ikke stopper opp.
- Pilotene lagres i `BookingSlotPilot` (navn, e-post, MyWebLog-id) per slot.

## MyWebLog API v5

All kontakt med MyWebLog går gjennom `src/server/myweblog/client.ts`, mot
`https://api.myweblog.se/main/v5`.

- **Autentisering:** OAuth 2.0 client credentials. API-nøkkelen (`MY_WEBLOG_CLIENT_SECRET`,
  starter med `mwla1_`) og dens Client ID (`MY_WEBLOG_CLIENT_ID`) byttes mot et tilgangstoken på
  `POST /oauth/token`. Tilgangstokenet holdes i minnet og fornyes ett minutt før det utløper (ca.
  hver time), og ved 401 `invalid_token` hentes et nytt og kallet prøves én gang til. Selve
  nøkkelen sendes bare til token-adressen. Å sende nøkkelen direkte, som i v4, slutter å virke
  2028-01-01.
- **Rettigheter på nøkkelen** (settes i MyWebLog under Integrations > API): lesetilgang (`r`) til
  **Objects** (`objects`) for Flyparken og flyplasstatus, og til **Users** (`users`) for
  ASL-gruppen (`/user-groups`, e-post og mobil). «Users, sensitive data» (`users_sensitive`),
  Bookings, Logbook og Economy trengs ikke. La IP-listen på nøkkelen stå tom: Vercel har ikke
  faste IP-adresser.
- **Lister** hentes med `limit=500` og følger `links.next` til den er `null`.
- **Flyparken:** `GET /organization` og `GET /objects?active=true&organization_id=…&include=status`.
  Status er `status.total_id` (0 OK, 1 gul, 2 rød). Objekter andre klubber deler med oss, og
  objekter uten status, vises ikke. Svaret caches i 5 minutter (`unstable_cache`).
- Grensen er 120 kall per minutt per nøkkel; henting av tilgangstoken teller som ett kall.

## Sikkerhet

- Administrasjonslenken er `‹bookingId›.‹HMAC›` og krever i tillegg riktig e-postadresse. Ingen
  hemmeligheter lagres i databasen; admin kan sende ny lenke og ugyldiggjøre gamle.
- «Send meg lenken» svarer likt uansett om e-posten finnes, for å unngå oppslag av kunder.
- Webhooks verifiseres med HMAC-SHA256, og betalingsstatus leses alltid tilbake fra Vipps.
- Kapasitet sjekkes med radlås på slot-et, så samtidige bookinger ikke kan overbooke.

## Kode

- `prisma/schema.prisma` – `BookingSlot`, `BookingSlotPilot`, `Booking`, `BookingEvent` (hendelseslogg).
- `src/server/booking/service.ts` – all forretningslogikk.
- `src/server/booking/emails.ts` – e-poster til kunde og vakthavende ASL.
- `src/server/myweblog/client.ts` – MyWebLog API v5-klient (OAuth 2.0, sider, feil).
- `src/server/myweblog/asl.ts` – henter ASLer fra MyWebLog.
- `src/server/payments/` – Vipps-klient, webhook-verifisering og simulert Vipps.
- `src/server/api/routers/booking.ts` (offentlig) og `booking-admin.ts` (admin).
- `src/app/booking/` – kundesider, `src/app/admin/booking/` – administrasjon.
- `src/app/api/vipps/webhook`, `src/app/api/cron/booking` – webhook og cron.
- `scripts/vipps-webhook.ts` – registrering av Vipps-webhook.
- Tester: `npm test`.
