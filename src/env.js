import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    AUTH_SECRET:
      process.env.NODE_ENV === "production"
        ? z.string()
        : z.string().optional(),
    DATABASE_URL: z.string().url(),
    // Direct (non-pooled) connection. Used only by the Prisma CLI for migrations,
    // not by the app at runtime, so it's optional. Locally it equals DATABASE_URL;
    // in prod it's the Supabase session pooler.
    DIRECT_URL: z.string().url().optional(),
    // MyWebLog API v5, OAuth 2.0 client credentials. The client id is the
    // "Client ID" shown next to the API token on the MyWebLog website
    // (Integrations, API); the client secret is the token itself (mwla1_...).
    // The token needs read access to the modules "Objects" (Flyparken and
    // airfield status) and "Users" (ASL group). Optional so the rest of the
    // app still runs without MyWebLog.
    MY_WEBLOG_CLIENT_ID: z.string().optional(),
    MY_WEBLOG_CLIENT_SECRET: z.string().optional(),
    // Id of the MyWebLog user group with the ASLs. Default 853 ("Seil Instruktører").
    MY_WEBLOG_ASL_GROUP: z.string().optional(),
    // A separate MyWebLog API token for signing in to /admin with a MyWebLog
    // username and password (POST /login-checks). It needs read access to the
    // module "Login check" (login_checks) only.
    MY_WEBLOG_LOGIN_CLIENT_ID: z.string().optional(),
    MY_WEBLOG_LOGIN_CLIENT_SECRET: z.string().optional(),
    // Comma-separated MyWebLog member numbers that get admin access (news and
    // booking). Defaults to the list in src/server/auth/admin-access.ts.
    MY_WEBLOG_ADMIN_MEMBER_NUMBERS: z.string().optional(),
    // Public base URL used in e-mails and Vipps return URLs, e.g. https://enhs.no
    APP_URL: z.string().url().optional(),
    // Signs booking management links. Falls back to AUTH_SECRET.
    BOOKING_TOKEN_SECRET: z.string().min(16).optional(),
    // Vipps MobilePay ePayment. Without these, a mock provider is used outside production.
    VIPPS_CLIENT_ID: z.string().optional(),
    VIPPS_CLIENT_SECRET: z.string().optional(),
    VIPPS_SUBSCRIPTION_KEY: z.string().optional(),
    VIPPS_MERCHANT_SERIAL_NUMBER: z.string().optional(),
    VIPPS_ENVIRONMENT: z.enum(["test", "production"]).default("test"),
    VIPPS_WEBHOOK_SECRET: z.string().optional(),
    // Transactional e-mail via Resend. Without a key, e-mails are logged to the console.
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().optional(),
    // Optional copy of all booking notifications (e.g. the booking administrators).
    BOOKING_ADMIN_EMAIL: z.string().email().optional(),
    // Local testing only: every e-mail to ASLs and admins goes here instead.
    // Ignored when NODE_ENV is production, so real pilots are never skipped.
    EMAIL_STAFF_REDIRECT: z.string().email().optional(),
    // Protects /api/cron/booking (Vercel Cron sends it as a Bearer token).
    CRON_SECRET: z.string().min(16).optional(),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    // NEXT_PUBLIC_CLIENTVAR: z.string(),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    AUTH_SECRET: process.env.AUTH_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL,
    MY_WEBLOG_CLIENT_ID: process.env.MY_WEBLOG_CLIENT_ID,
    MY_WEBLOG_CLIENT_SECRET: process.env.MY_WEBLOG_CLIENT_SECRET,
    MY_WEBLOG_ASL_GROUP: process.env.MY_WEBLOG_ASL_GROUP,
    MY_WEBLOG_LOGIN_CLIENT_ID: process.env.MY_WEBLOG_LOGIN_CLIENT_ID,
    MY_WEBLOG_LOGIN_CLIENT_SECRET: process.env.MY_WEBLOG_LOGIN_CLIENT_SECRET,
    MY_WEBLOG_ADMIN_MEMBER_NUMBERS: process.env.MY_WEBLOG_ADMIN_MEMBER_NUMBERS,
    APP_URL: process.env.APP_URL,
    BOOKING_TOKEN_SECRET: process.env.BOOKING_TOKEN_SECRET,
    VIPPS_CLIENT_ID: process.env.VIPPS_CLIENT_ID,
    VIPPS_CLIENT_SECRET: process.env.VIPPS_CLIENT_SECRET,
    VIPPS_SUBSCRIPTION_KEY: process.env.VIPPS_SUBSCRIPTION_KEY,
    VIPPS_MERCHANT_SERIAL_NUMBER: process.env.VIPPS_MERCHANT_SERIAL_NUMBER,
    VIPPS_ENVIRONMENT: process.env.VIPPS_ENVIRONMENT,
    VIPPS_WEBHOOK_SECRET: process.env.VIPPS_WEBHOOK_SECRET,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
    BOOKING_ADMIN_EMAIL: process.env.BOOKING_ADMIN_EMAIL,
    EMAIL_STAFF_REDIRECT: process.env.EMAIL_STAFF_REDIRECT,
    CRON_SECRET: process.env.CRON_SECRET,
    NODE_ENV: process.env.NODE_ENV,
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
