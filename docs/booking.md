# Booking av opplevelsesturer med seilfly

Kunder booker en opplevelsestur i en kalender (`/booking`), betaler med Vipps og
administrerer bookingen selv via en lenke med token + e-postadresse. Bookingadministratorer
(medlemmer på adminlisten, se [Innlogging og tilgang](#innlogging-og-tilgang)) frigir slots og følger opp i `/admin/booking`. Vakthavende
pilot – én eller flere ASLer (ansvarlig seilflyger) – får listen over morgendagens passasjerer
på e-post kvelden før.

## Roller og flyt

| Rolle                    | Hva de gjør                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Booker**               | Velger dag og tidspunkt i kalenderen, velger tur (standard / akrobatikk), fyller inn kontakt- og passasjeropplysninger, godtar vilkår og betaler med Vipps. Får e-post med lenke til `/booking/administrer?token=…` og må oppgi e-postadressen sin for å åpne bookingen. Kan endre opplysninger/kommentar, flytte til et annet ledig tidspunkt og avbestille **mer enn 48 timer før** (reservasjonen frigis). Senere kan bookingen ikke endres, bare avbestilles **uten refusjon** (beløpet trekkes) frem til kl. 20 dagen før; da er den låst. I dag og i morgen kan ikke bookes. Har man mistet lenken, kan man få den tilsendt på nytt. |
| **Bookingadministrator** | Frigir slots (dato, ett eller flere klokkeslett, varighet, akrobatikk tillatt, én eller flere vakthavende ASLer). Ser alle bookinger i kalender og liste. Bekrefter at et slot er **gjennomført** (betalingen trekkes), eller **avlyser pga. vær** (alle bookinger refunderes og kundene får e-post). Slots uten bookinger avlyses ikke, de **slettes** (ingen får e-post). Avlyste og slettede slots forsvinner fra kalenderen; bookingene på dem står fortsatt under «Alle bookinger». Kan også avlyse, flytte, fullføre og refundere enkeltbookinger.                                                                                   |
| **Vakthavende pilot**    | Må være ASL. Velges blant medlemmene i ASL-gruppen i MyWebLog; ett slot (og dermed hver booking på det) kan ha flere ASLer. ASL trenger bare å vite hvem som kommer når: hver ASL får **én e-post kvelden før etter kl. 20** (når kundenes bookinger er låst) med morgendagens passasjerer (tidspunkt, passasjer, vekt, kontaktinfo, kommentar). Endringer i bookinger gir ingen e-post til ASL. Admin kan sende oversikten på nytt for en hel dag (knappen ved datoen).                                                                                                                                                                   |

## Betaling (Vipps MobilePay ePayment)

Vipps krever at beløpet ikke trekkes før tjenesten er levert. Derfor, for bookinger:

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

## Gavekort uten fast dato

For dem som vil gi bort en tur uten å vite dagen (`/booking/gavekort`):

1. Kjøperen velger standard eller akrobatikk, skriver hvem gavekortet er til (og en hilsen) og
   betaler med Vipps.
2. Når kjøperen godkjenner, **trekkes hele beløpet med en gang**. Gavekortet er det som leveres, så
   det er ingen reservasjon som venter på turen.
3. Kjøperen får e-post med gavekortnummer (`DFK-XXXX-XXXX`) og lenke til gavekortet, som kan skrives
   ut. Gavekortet er gyldig i ett år fra kjøpsdatoen (`GIFT_CARD_VALID_YEARS`), og datoen står på
   gavekortet. Admin (`BOOKING_ADMIN_EMAIL`) får beskjed om salget.
4. Mottakeren kontakter Seilflygruppa og oppgir nummeret. Klubben avtaler tidspunkt og merker
   gavekortet som **brukt** under «Gavekort» i admin. Skal ASL ha passasjeren på kveldslisten, må
   klubben også legge turen inn på et tidspunkt i kalenderen.
5. Admin kan **refundere** et ubrukt gavekort (for eksempel ved angrerett innen 14 dager). Kjøperen
   får e-post om det.

Gavekort ligger i en egen tabell (`GiftCard`) og har Vipps-referanser som starter med `seilfly-gave-`,
så webhooken og cron vet om det er en booking eller et gavekort. Lenken til gavekortet er signert
for gavekort og kan ikke åpne en booking.

I Vipps starter referansen med `seilfly-` (`seilfly-20261222-…` for bookinger, `seilfly-gave-…` for
gavekort), og teksten med «Seilfly:», så kassereren ser hvilken gruppe kjøpet gjelder. Skal flere
grupper selge, bør hver få sitt eget salgssted i Vipps.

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
   - `BOOKING_ADMIN_EMAIL` (valgfri) – får e-post ved ny booking og når en kunde avbestiller.
   - `EMAIL_STAFF_REDIRECT` (bare lokalt) – alle e-poster til ASLer og admin går hit i stedet,
     med en linje øverst om hvem de ellers ville gått til. Ignoreres i produksjon. Uten eget
     domene i Resend: sett `EMAIL_FROM="Drammen Flyklubb <onboarding@resend.dev>"`; da leverer
     Resend bare til e-posten kontoen er registrert med og til `*@resend.dev`.
   - `MY_WEBLOG_CLIENT_ID`, `MY_WEBLOG_CLIENT_SECRET` – MyWebLog API v5 (se under), brukes til å
     hente ASLer og til Flyparken. `MY_WEBLOG_ASL_GROUP` – id på ASL-gruppen i MyWebLog
     (standard `853`, «Seil Instruktører»).
   - `MY_WEBLOG_LOGIN_CLIENT_ID`, `MY_WEBLOG_LOGIN_CLIENT_SECRET` – egen MyWebLog-nøkkel for
     innlogging til `/admin`. `MY_WEBLOG_ADMIN_MEMBER_NUMBERS` – medlemsnumre med admintilgang
     (standard `135290,132420`).
   - `CRON_SECRET` – beskytter `/api/cron/booking`.
3. Registrer Vipps-webhook (én gang per miljø) og lagre hemmeligheten som `VIPPS_WEBHOOK_SECRET`:
   ```bash
   npm run vipps:webhook -- register https://enhs.no/api/vipps/webhook
   npm run vipps:webhook -- list
   ```
4. Cron: `vercel.json` kjører `/api/cron/booking` daglig kl. 19:05 UTC (20:05 vinter, 21:05
   sommer): påminnelse til kunder, passasjerlisten for neste dag til ASL (sendes bare etter kl. 20
   norsk tid, når kundenes bookinger er låst), og avstemming av ubetalte bookinger. Andre plattformer: kall
   `GET /api/cron/booking` med `Authorization: Bearer $CRON_SECRET`.

## Regler (endres i `src/lib/booking/config.ts`)

- Priser: standard 2 000 kr, akrobatikk 4 000 kr (prisen lagres på bookingen ved bestilling).
- Kunden kan endre, flytte og avbestille selv mer enn 48 timer før; reservasjonen frigis da.
- Mellom 48 timer før og kl. 20 dagen før kan kunden bare avbestille, uten refusjon: beløpet trekkes
  i Vipps før bookingen avlyses (feiler trekket, avlyses den ikke).
- Fra kl. 20 dagen før er bookingen låst; ASL har da fått passasjerlisten.
- I dag og i morgen kan ikke bookes (`BOOKING_MIN_DAYS_AHEAD`), så listen ASL får kvelden før er
  endelig. Kalenderen viser bare dager som kan bookes. Maks passasjervekt 105 kg.
- Et slot er én flygning med én passasjerplass. Kapasitet er alltid 1 og kan ikke endres i admin.
- Avlysning pga. vær eller av klubben gir alltid full refusjon. Ved no-show velger admin selv om
  beløpet trekkes eller refunderes.
- Når klubben avlyser (et slot, en booking, refusjon av en gjennomført tur eller «Avslutt
  booking» i oppfølgingspanelet), må admin skrive en begrunnelse. Den vises på kundens
  bookingside, i e-posten til kunden, i varselet til ASL og i admin.
- Alle tider vises og registreres i Europe/Oslo.

## Vakthavende ASL fra MyWebLog

`src/server/myweblog/asl.ts` bygger ASL-listen i to steg:

1. `GET /main/v5/user-groups/853?include=users` – de aktive medlemmene i ASL-gruppen
   («Seil Instruktører», kan overstyres med `MY_WEBLOG_ASL_GROUP`).
2. `GET /main/v5/users/{id}?include=email,phone` for hvert medlem (fire om gangen), fordi
   gruppen bare gir id og navn. Slik leses ikke kontaktinfo om resten av klubbens medlemmer.

E-post er første adresse MyWebLog ikke har merket som ugyldig, og telefon er
`phone.mobile.e164`. Listen caches i 10 minutter og kan oppdateres fra admin.

- Bare ASLer med e-post i MyWebLog kan velges. Nye piloter på et slot valideres mot listen på
  serveren; piloter som allerede står på et slot beholdes selv om de senere går ut av gruppen.
- Er MyWebLog ikke konfigurert eller nede, vises tidligere brukte piloter og admin kan legge inn
  pilot manuelt (med en advarsel), slik at frigiving av slots ikke stopper opp.
- Pilotene lagres i `BookingSlotPilot` (navn, e-post, MyWebLog-id) per slot.

## Innlogging og tilgang

`/admin` (nyheter og booking) logges inn med brukernavn og passord fra MyWebLog. Det finnes
ingen egne passord i databasen.

1. Innloggingssiden (`/admin/signin`) sender brukernavn og passord til NextAuth-provideren
   `myweblog` (`src/server/auth/config.ts`).
2. Provideren sjekker dem med `POST /login-checks` med **innloggingsnøkkelen**. Den svarer bare
   ja/nei og MyWebLog-bruker-id, og godtar bare aktive medlemmer av klubben.
3. Medlemsnummeret hentes med `GET /users/{id}` med den vanlige nøkkelen (Users, lesetilgang).
4. Bare medlemsnumre i `MY_WEBLOG_ADMIN_MEMBER_NUMBERS` slipper inn (standard `135290,132420,121337`,
   satt i `src/server/auth/admin-access.ts`). Andre medlemmer får «ingen tilgang», og det lagres
   ingenting om dem.
5. For admins lagres en `User` med `myweblogUserId`, `memberNumber`, navn og rollen `ADMIN`.

**Tilgangsstyring:** Rollen i sesjonen regnes ut fra adminlisten hver gang sesjonen leses, ikke
fra databasen. Fjerner du et medlemsnummer fra listen og deployer, mister personen tilgangen med
en gang, også om de er logget inn. Sesjonen varer i 12 timer; etter det må MyWebLog godkjenne
passordet på nytt, så et medlem som er deaktivert i MyWebLog kommer ikke inn igjen. Alle
admin-kall i tRPC går gjennom `adminProcedure`, som krever rollen `ADMIN`, og sidene under
`/admin` viser «Ingen tilgang» uten den.

Blir det flere administratorer, kan listen erstattes med en egen brukergruppe i MyWebLog (som
ASL-gruppen), slik at tilgangen styres i MyWebLog i stedet for i miljøvariabler.

**Innloggingsnøkkelen** (`MY_WEBLOG_LOGIN_CLIENT_ID`/`MY_WEBLOG_LOGIN_CLIENT_SECRET`) lages i
MyWebLog under Integrations > API og trenger bare lesetilgang (`r`) til **Login check**
(`login_checks`). Den er egen fordi MyWebLog har grenser per nøkkel: etter 20 feilede
innlogginger på 10 minutter (kode 10016), eller for mange feil passord for ett brukernavn (kode
10012), svarer MyWebLog 429 en stund. Med egen nøkkel påvirker ikke feilede innlogginger
Flyparken og ASL-listen. Brukeren får da beskjed om å vente.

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
- **Innlogging:** `POST /login-checks` med innloggingsnøkkelen, se
  [Innlogging og tilgang](#innlogging-og-tilgang).
- Grensen er 120 kall per minutt per nøkkel; henting av tilgangstoken teller som ett kall.

## Sikkerhet

- Administrasjonslenken er `‹bookingId›.‹HMAC›` og krever i tillegg riktig e-postadresse. Ingen
  hemmeligheter lagres i databasen; admin kan sende ny lenke og ugyldiggjøre gamle.
- «Send meg lenken» svarer likt uansett om e-posten finnes, for å unngå oppslag av kunder.
- Webhooks verifiseres med HMAC-SHA256, og betalingsstatus leses alltid tilbake fra Vipps.
- Kapasitet sjekkes med radlås på slot-et, så samtidige bookinger ikke kan overbooke.

## Kode

- `prisma/schema.prisma` – `BookingSlot`, `BookingSlotPilot`, `Booking`, `BookingEvent` (hendelseslogg),
  `GiftCard`.
- `src/server/booking/service.ts` – all forretningslogikk for bookinger.
- `src/server/booking/gift-cards.ts` – gavekort uten dato (kjøp, trekk, brukt, refusjon).
- `src/server/booking/emails.ts` – e-poster til kunde og vakthavende ASL.
- `src/server/myweblog/client.ts` – MyWebLog API v5-klient (OAuth 2.0, sider, feil).
- `src/server/myweblog/asl.ts` – henter ASLer fra MyWebLog.
- `src/server/myweblog/member-login.ts` – sjekker MyWebLog-innlogging og henter medlemsnummer.
- `src/server/auth/config.ts` og `admin-access.ts` – NextAuth med MyWebLog og adminlisten.
- `src/server/payments/` – Vipps-klient, webhook-verifisering og simulert Vipps.
- `src/server/api/routers/booking.ts` (offentlig) og `booking-admin.ts` (admin).
- `src/app/booking/` – kundesider, `src/app/admin/booking/` – administrasjon.
- `src/app/api/vipps/webhook`, `src/app/api/cron/booking` – webhook og cron.
- `scripts/vipps-webhook.ts` – registrering av Vipps-webhook.
- Tester: `npm test`.
