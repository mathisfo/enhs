import { env } from "@/env";

/**
 * Duty pilots for experience flights must be ASL ("ansvarlig seilflyger"). The
 * club keeps them as a user group in MyWebLog, so the list is read from the
 * MyWebLog users API instead of being maintained in two places.
 */
const MYWEBLOG_USERS_URL = "https://api.myweblog.se/main/v4/users/";
const PAGE_SIZE = 500;
const MAX_PAGES = 10;
const CACHE_MS = 10 * 60 * 1000;
export const DEFAULT_ASL_GROUP = "ASL";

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

const isObject = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function text(obj: Json, ...keys: string[]): string | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number") return String(v);
  }
  return null;
}

function groupsOf(user: Json): Json[] {
  const raw = user.user_groups ?? user.groups;
  return Array.isArray(raw) ? raw.filter(isObject) : [];
}

/**
 * Matches the configured group: a numeric value is a MyWebLog group id,
 * anything else is compared (case-insensitively) with the group name. The
 * default also accepts the spelled-out name "Ansvarlig seilflyger".
 */
export function isAslGroup(group: Json, wanted: string): boolean {
  const target = wanted.trim().toLowerCase();
  if (/^\d+$/.test(target)) return text(group, "id", "group_id") === target;
  const names = ["name", "group_name", "title", "description"]
    .map((k) => text(group, k)?.toLowerCase())
    .filter((n): n is string => Boolean(n));
  if (names.includes(target)) return true;
  return (
    target === DEFAULT_ASL_GROUP.toLowerCase() &&
    names.some((n) => n.includes("ansvarlig seilflyger"))
  );
}

function nameOf(user: Json): string | null {
  const full = [
    text(user, "first_name", "firstname", "fornamn"),
    text(user, "last_name", "lastname", "efternamn"),
  ]
    .filter(Boolean)
    .join(" ");
  return full || text(user, "full_name", "fullname", "name");
}

/** Picks the ASL members out of a raw MyWebLog users list. */
export function extractAslPilots(
  users: unknown[],
  group: string = DEFAULT_ASL_GROUP,
): AslPilot[] {
  const byKey = new Map<string, AslPilot>();
  for (const user of users) {
    if (!isObject(user)) continue;
    if (!groupsOf(user).some((g) => isAslGroup(g, group))) continue;
    const name = nameOf(user);
    if (!name) continue;
    const email = text(user, "email", "email_address", "epost")?.toLowerCase();
    const pilot: AslPilot = {
      myweblogUserId: text(user, "id", "user_id"),
      name,
      email: email?.includes("@") ? email : null,
      phone: text(user, "mobile", "mobile_phone", "cellphone", "phone"),
    };
    byKey.set(pilot.myweblogUserId ?? pilot.email ?? name, pilot);
  }
  return [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name, "nb"));
}

function usersFrom(payload: unknown): unknown[] {
  if (isObject(payload)) {
    if (Array.isArray(payload.errors) && payload.errors.length) {
      const message = payload.errors
        .map((e) => (isObject(e) ? text(e, "message") : null))
        .filter(Boolean)
        .join("; ");
      throw new Error(message || "MyWebLog returnerte en feil.");
    }
    if (Array.isArray(payload.users)) return payload.users;
  }
  throw new Error("Uventet svar fra MyWebLog (mangler users).");
}

async function fetchAllUsers(apiKey: string): Promise<unknown[]> {
  const all: unknown[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({
      active: "1",
      verbose: "true",
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
    });
    const res = await fetch(`${MYWEBLOG_USERS_URL}?${params}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Request-Id": crypto.randomUUID(),
      },
      // Member data – never put it in the shared Next.js data cache.
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`MyWebLog svarte med status ${res.status}.`);
    const users = usersFrom(await res.json());
    all.push(...users);
    if (users.length < PAGE_SIZE) break;
  }
  return all;
}

const cache = globalThis as unknown as {
  aslPilotsCache?: { at: number; result: AslPilotsResult };
};

/** ASL pilots from MyWebLog, cached in memory for 10 minutes. */
export async function getAslPilots(
  opts: { fresh?: boolean } = {},
): Promise<AslPilotsResult> {
  const apiKey =
    env.MY_WEBLOG_USERS_API_KEY ?? env.MY_WEBLOG_OBJECTS_AND_BOOKINGS_API_KEY;
  if (!apiKey) return { status: "unconfigured" };

  const hit = cache.aslPilotsCache;
  if (!opts.fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.result;

  let result: AslPilotsResult;
  try {
    const pilots = extractAslPilots(
      await fetchAllUsers(apiKey),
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
