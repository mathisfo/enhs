import { env } from "@/env";
import {
  getMyWebLogItem,
  isMyWebLogConfigured,
  MyWebLogApiError,
} from "@/server/myweblog/client";

/**
 * Duty pilots for experience flights must be ASL ("ansvarlig seilflyger"). The
 * club keeps them as a user group in MyWebLog ("Seil Instruktører", id 853),
 * so the list is read from the MyWebLog API v5 instead of being maintained in
 * two places:
 *
 * 1. GET /user-groups/{id}?include=users – who is in the group.
 * 2. GET /users/{id}?include=email,phone – e-mail and mobile per member, since
 *    the group only lists id and name. Asking per member avoids reading the
 *    contact details of every club member.
 *
 * The API key needs read access to the "Users" module.
 */
export const DEFAULT_ASL_USER_GROUP_ID = 853;
const CACHE_MS = 10 * 60 * 1000;
/** Parallel member look-ups; MyWebLog allows 120 calls per minute. */
const MEMBER_LOOKUP_CONCURRENCY = 4;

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

/**
 * The configured ASL group: MY_WEBLOG_ASL_GROUP when it is a group id,
 * otherwise 853 (an old group name such as "ASL" falls back to the default).
 */
export function aslUserGroupId(): number {
  const configuredGroupId = Number(env.MY_WEBLOG_ASL_GROUP);
  return Number.isInteger(configuredGroupId) && configuredGroupId > 0
    ? configuredGroupId
    : DEFAULT_ASL_USER_GROUP_ID;
}

/**
 * Ids of the active members of a user group, as GET /user-groups/{id}
 * ?include=users returns it: { id, name, users: [{ id, name, active }] }.
 */
export function activeGroupMemberIds(userGroup: unknown): number[] {
  if (!isObject(userGroup) || !Array.isArray(userGroup.users)) {
    throw new Error("Uventet svar fra MyWebLog (gruppen mangler users).");
  }
  return userGroup.users
    .filter(isObject)
    .filter((groupMember) => groupMember.active === true)
    .map((groupMember) => groupMember.id)
    .filter((memberId): memberId is number => Number.isInteger(memberId));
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

/** A v5 user (GET /users/{id}?include=email,phone) as an ASL pilot. */
export function toAslPilot(user: unknown): AslPilot | null {
  if (!isObject(user)) return null;
  const name = nameOf(user);
  if (!name) return null;
  return {
    myweblogUserId: text(user, "id"),
    name,
    email: emailOf(user),
    phone: mobilePhoneOf(user),
  };
}

/** Sorted by name, one entry per MyWebLog user. */
export function sortAslPilots(pilots: (AslPilot | null)[]): AslPilot[] {
  const pilotsByKey = new Map<string, AslPilot>();
  for (const pilot of pilots) {
    if (!pilot) continue;
    pilotsByKey.set(pilot.myweblogUserId ?? pilot.email ?? pilot.name, pilot);
  }
  return [...pilotsByKey.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "nb"),
  );
}

async function fetchAslPilots(): Promise<AslPilot[]> {
  const memberIds = activeGroupMemberIds(
    await getMyWebLogItem(`/user-groups/${aslUserGroupId()}`, {
      include: "users",
    }),
  );

  const pilots: (AslPilot | null)[] = [];
  for (
    let batchStart = 0;
    batchStart < memberIds.length;
    batchStart += MEMBER_LOOKUP_CONCURRENCY
  ) {
    const memberBatch = memberIds.slice(
      batchStart,
      batchStart + MEMBER_LOOKUP_CONCURRENCY,
    );
    const members = await Promise.all(
      memberBatch.map((memberId) =>
        getMyWebLogItem(`/users/${memberId}`, {
          include: "email,phone",
        }).catch((error: unknown) => {
          // A member deleted since the group was read is simply left out.
          if (error instanceof MyWebLogApiError && error.httpStatus === 404) {
            return null;
          }
          throw error;
        }),
      ),
    );
    pilots.push(...members.map(toAslPilot));
  }
  return sortAslPilots(pilots);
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
    result = {
      status: "ok",
      pilots: await fetchAslPilots(),
      fetchedAt: new Date(),
    };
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
