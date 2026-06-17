import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Password hashing helpers backed by Node's built-in scrypt, so we don't pull in
 * an extra dependency. Stored format is `salt:hash`, both hex-encoded.
 */

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) {
    return false;
  }

  const hashBuffer = Buffer.from(hash, "hex");
  const derived = scryptSync(password, salt, KEY_LENGTH);
  if (hashBuffer.length !== derived.length) {
    return false;
  }

  return timingSafeEqual(hashBuffer, derived);
}
