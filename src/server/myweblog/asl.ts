import { env } from "@/env";
import {
  getAllMyWebLogListItems,
  isMyWebLogConfigured,
} from "@/server/myweblog/client";

/**
 * Duty pilots for experience flights must be ASL ("ansvarlig seilflyger"). The
 * club keeps them as a user group in MyWebLog, so the list is read from
 * GET /users in the MyWebLog API v5 instead of being maintained in two places.
 * The API key needs read access to the "Users" module.
 */
const CACHE_MS = 10 * 60 * 1000;
export const DEFAULT_ASL_GROUP = "ASL";

/** The blocks of a v5 user that the ASL list needs (no sensitive data). */
const ASL_USER_BLOCKS = ["user_groups", "email", "phone"].join(",");

export type AslPilot = {
  myweblogUserId: string | null;
  name: string;
  email: string | null;
  phone: string | null;
};

export type AslPilotsResult =
  | { status: "ok"; pilots: AslPilot[]; fetchedAt: Date }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function text(obj: Json, key: string): string | null {
  const value = obj[key];
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return null;
}

/** v5 block user_groups: a list of { id, name }. */
function userGroupsOf(user: Json): Json[] {
  return Array.isArray(user.user_groups)
    ? user.user_groups.filter(isObject)
    : [];
}

/**
 * Matches the configured group: a numeric value is a MyWebLog group id,
 * anything else is compared (case-insensitively) with the group name. The
 * default also accepts the spelled-out name "Ansvarlig seilflyger".
 */
export function isAslGroup(userGroup: Json, wantedGroup: string): boolean {
  const target = wantedGroup.trim().toLowerCase();
  if (/^\d+$/.test(target)) return text(userGroup, "id") === target;
  const groupName = text(userGroup, "name")?.toLowerCase();
  if (!groupName) return false;
  if (groupName === target) return true;
  return (
    target === DEFAULT_ASL_GROUP.toLowerCase() &&
    groupName.includes("ansvarlig seilflyger")
  );
}

/** v5 field name, or first and last name when name is empty. */
function nameOf(user: Json): string | null {
  return (
    text(user, "name") ??
    ([text(user, "first_name"), text(user, "last_name")]
      .filter(Boolean)
      .join(" ") ||
      null)
  );
}

/**
 * v5 block email: a list of { address, invalid }, the primary address first.
 * Addresses MyWebLog has seen bounce are skipped.
 */
function emailOf(user: Json): string | null {
  const emailAddresses = Array.isArray(user.email)
    ? user.email.filter(isObject)
    : [];
  for (const emailAddress of emailAddresses) {
    if (emailAddress.invalid === true) continue;
    const address = text(emailAddress, "address")?.toLowerCase();
    if (address?.includes("@")) return address;
  }
  return null;
}

/** v5 block phone: mobile.e164 is the whole number, e.g. "+4790000000". */
function mobilePhoneOf(user: Json): string | null {
  const phone = isObject(user.phone) ? user.phone : null;
  const mobile = phone && isObject(phone.mobile) ? phone.mobile : null;
  return mobile ? text(mobile, "e164") : null;
}

/** Picks the ASL members out of a v5 users list (GET /users). */
export function extractAslPilots(
  users: unknown[],
  group: string = DEFAULT_ASL_GROUP,
): AslPilot[] {
  const pilotsByKey = new Map<string, AslPilot>();
  for (const user of users) {
    if (!isObject(user)) continue;
    if (!userGroupsOf(user).some((userGroup) => isAslGroup(userGroup, group)))
      continue;
    const name = nameOf(user);
    if (!name) continue;
    const pilot: AslPilot = {
      myweblogUserId: text(user, "id"),
      name,
      email: emailOf(user),
      phone: mobilePhoneOf(user),
    };
    pilotsByKey.set(pilot.myweblogUserId ?? pilot.email ?? name, pilot);
  }
  return [...pilotsByKey.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "nb"),
  );
}

const cache = globalThis as unknown as {
  aslPilotsCache?: { at: number; result: AslPilotsResult };
};

/** ASL pilots from MyWebLog, cached in memory for 10 minutes. */
export async function getAslPilots(
  opts: { fresh?: boolean } = {},
): Promise<AslPilotsResult> {
  if (!isMyWebLogConfigured()) return { status: "unconfigured" };

  const hit = cache.aslPilotsCache;
  if (!opts.fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.result;

  let result: AslPilotsResult;
  try {
    const activeUsers = await getAllMyWebLogListItems("/users", {
      active: true,
      include: ASL_USER_BLOCKS,
    });
    const pilots = extractAslPilots(
      activeUsers,
      env.MY_WEBLOG_ASL_GROUP ?? DEFAULT_ASL_GROUP,
    );
    result = { status: "ok", pilots, fetchedAt: new Date() };
  } catch (error) {
    console.error("[myweblog] could not fetch ASL pilots", error);
    result = {
      status: "error",
      message: error instanceof Error ? error.message : String(error),
    };
  }
  // Failures are only cached for 30 s so a MyWebLog outage doesn't slow every
  // request but recovers quickly.
  cache.aslPilotsCache = {
    at: result.status === "ok" ? Date.now() : Date.now() - CACHE_MS + 30_000,
    result,
  };
  return result;
}
