/**
 * Why a MyWebLog sign-in to /admin was refused. Shared by the NextAuth
 * provider (server) and the sign-in page (client); the code ends up in the
 * URL and in the result of `signIn()`, so it never says more than the page.
 */
export type MyWebLogSignInRefusal =
  "invalid_login" | "no_admin_access" | "rate_limited" | "myweblog_unavailable";

const SIGN_IN_REFUSAL_MESSAGES: Record<MyWebLogSignInRefusal, string> = {
  invalid_login: "Feil brukernavn eller passord i MyWebLog.",
  no_admin_access:
    "Du er logget inn i MyWebLog, men har ikke tilgang til administrasjonen.",
  rate_limited:
    "For mange innloggingsforsøk. Vent noen minutter og prøv igjen.",
  myweblog_unavailable: "Fikk ikke kontakt med MyWebLog. Prøv igjen om litt.",
};

export function signInRefusalMessage(refusalCode: string | undefined): string {
  return refusalCode && refusalCode in SIGN_IN_REFUSAL_MESSAGES
    ? SIGN_IN_REFUSAL_MESSAGES[refusalCode as MyWebLogSignInRefusal]
    : SIGN_IN_REFUSAL_MESSAGES.invalid_login;
}
