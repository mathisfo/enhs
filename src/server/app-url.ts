import { env } from "@/env";

/** Absolute base URL for links in e-mails and Vipps return URLs. */
export function getAppUrl(): string {
  if (env.APP_URL) return env.APP_URL.replace(/\/$/, "");
  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercelUrl) return `https://${vercelUrl}`;
  return `http://localhost:${process.env.PORT ?? "3000"}`;
}

export function absoluteUrl(path: string): string {
  return `${getAppUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
