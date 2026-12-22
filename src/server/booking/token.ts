import { createHmac, timingSafeEqual } from "node:crypto";

import { env } from "@/env";

/**
 * Booking management tokens are stateless: `<bookingId>.<hmac>`, where the
 * HMAC covers the booking id and its `tokenVersion`. Nothing secret is stored
 * in the database, links can be re-issued at any time, and bumping
 * `tokenVersion` revokes all previously issued links.
 */

const DEV_FALLBACK_SECRET = "dev-only-booking-token-secret-change-me";

function getSecret(): string {
  const secret = env.BOOKING_TOKEN_SECRET ?? env.AUTH_SECRET;
  if (secret) return secret;
  if (env.NODE_ENV === "production") {
    throw new Error("BOOKING_TOKEN_SECRET eller AUTH_SECRET må være satt.");
  }
  return DEV_FALLBACK_SECRET;
}

type TokenKind = "booking" | "gift";

function sign(
  id: string,
  tokenVersion: number,
  secret: string,
  kind: TokenKind = "booking",
) {
  return createHmac("sha256", secret)
    .update(`${kind}:${id}:${tokenVersion}`)
    .digest("base64url");
}

export function createManageToken(
  bookingId: string,
  tokenVersion: number,
  secret: string = getSecret(),
): string {
  return `${bookingId}.${sign(bookingId, tokenVersion, secret)}`;
}

/** Extracts the booking id without verifying; verify with `verifyManageToken`. */
export function parseManageToken(token: string): string | null {
  const match = /^([a-z0-9]{10,40})\.([A-Za-z0-9_-]{43})$/.exec(token);
  return match?.[1] ?? null;
}

export function verifyManageToken(
  token: string,
  bookingId: string,
  tokenVersion: number,
  secret: string = getSecret(),
): boolean {
  const expected = Buffer.from(
    createManageToken(bookingId, tokenVersion, secret),
  );
  const actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/**
 * Gift card links work like booking links, but are signed for a different
 * purpose so a gift card token can never open a booking or the other way
 * round. The link alone opens the card, so the buyer can print it.
 */
export function createGiftCardToken(
  giftCardId: string,
  tokenVersion: number,
  secret: string = getSecret(),
): string {
  return `${giftCardId}.${sign(giftCardId, tokenVersion, secret, "gift")}`;
}

export function verifyGiftCardToken(
  token: string,
  giftCardId: string,
  tokenVersion: number,
  secret: string = getSecret(),
): boolean {
  const expected = Buffer.from(
    createGiftCardToken(giftCardId, tokenVersion, secret),
  );
  const actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
