import { TRPCError } from "@trpc/server";
import { unstable_cache } from "next/cache";
import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import {
  getAllMyWebLogListItems,
  getMyWebLogItem,
  isMyWebLogConfigured,
} from "@/server/myweblog/client";

/** MyWebLog registration for Hokksund flyplass (the airfield object). */
const AIRFIELD_REGISTRATION = "ENHS";

/** Registrations to hide from the fleet (e.g. aircraft no longer in the club). */
const EXCLUDED_REGISTRATIONS = new Set(["LN-GUD"]);

/** Aircraft status is shown live, but MyWebLog is asked at most every 5 min. */
const OBJECT_STATUS_CACHE_SECONDS = 300;

const organizationSchema = z.object({ id: z.number() });

const objectWithStatusSchema = z.object({
  id: z.number(),
  registration: z.string().nullable(),
  organization: z.object({ id: z.number() }),
  status: z
    .object({
      // 0 = OK, 1 = yellow, 2 = red, null when the website has no status.
      total_id: z.number().nullable(),
    })
    .nullable(),
});

type ObjectStatusSummary = {
  id: number;
  registration: string;
  statusId: number;
};

export type AircraftStatus = "ok" | "anmerkning" | "grounded";
export type FleetSectionKey = "seilfly" | "motorfly" | "sportsfly";
export type AirfieldStatus = "open" | "restricted" | "closed";

export type Aircraft = {
  id: number;
  registration: string;
  status: AircraftStatus;
};

/**
 * The club's own active objects with their status, from
 * GET /objects?include=status (v4: objects/status/). v5 also lists objects
 * other organizations share with the club, so those are left out. Objects
 * the website has no status for (v4 did not list them) are left out too.
 */
async function fetchClubObjectStatuses(): Promise<ObjectStatusSummary[]> {
  const clubOrganization = organizationSchema.parse(
    await getMyWebLogItem("/organization"),
  );
  const objects = z.array(objectWithStatusSchema).parse(
    await getAllMyWebLogListItems("/objects", {
      active: true,
      organization_id: clubOrganization.id,
      include: "status",
    }),
  );

  return objects.flatMap((object) =>
    object.organization.id === clubOrganization.id &&
    object.registration &&
    object.status?.total_id != null
      ? [
          {
            id: object.id,
            registration: object.registration,
            statusId: object.status.total_id,
          },
        ]
      : [],
  );
}

const getCachedClubObjectStatuses = unstable_cache(
  fetchClubObjectStatuses,
  ["myweblog-v5-club-object-statuses"],
  { revalidate: OBJECT_STATUS_CACHE_SECONDS },
);

/** Fetch the object status list, as a tRPC error if MyWebLog is unavailable. */
async function fetchObjectsStatus(): Promise<ObjectStatusSummary[]> {
  if (!isMyWebLogConfigured()) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message:
        "MyWebLog er ikke konfigurert (MY_WEBLOG_CLIENT_ID og MY_WEBLOG_CLIENT_SECRET).",
    });
  }

  try {
    return await getCachedClubObjectStatuses();
  } catch (error) {
    console.error("[myweblog] could not fetch object statuses", error);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: error instanceof Error ? error.message : String(error),
      cause: error,
    });
  }
}

/** status.total_id → aircraft status badge (0 = OK, 1 = Anmerkning, 2 = Grounded). */
function toStatus(statusId: number): AircraftStatus {
  switch (statusId) {
    case 1:
      return "anmerkning";
    case 2:
      return "grounded";
    default:
      return "ok";
  }
}

/** status.total_id → airfield status (0 = Åpen, 1 = Åpen med restriksjoner, 2 = Stengt). */
function toAirfieldStatus(statusId: number): AirfieldStatus {
  switch (statusId) {
    case 1:
      return "restricted";
    case 2:
      return "closed";
    default:
      return "open";
  }
}

/** Registration prefix decides which discipline an aircraft belongs to. */
function toSection(registration: string): FleetSectionKey {
  if (registration.startsWith("LN-G")) return "seilfly";
  if (registration.startsWith("LN-Y")) return "sportsfly";
  return "motorfly";
}

export const fleetRouter = createTRPCRouter({
  /** Live aircraft status from MyWebLog, grouped by discipline. */
  list: publicProcedure.query(async () => {
    const objects = await fetchObjectsStatus();

    const sections: Record<FleetSectionKey, Aircraft[]> = {
      seilfly: [],
      motorfly: [],
      sportsfly: [],
    };

    // Only real aircraft (LN-* registrations) — excludes the simulator,
    // bookable activities and buildings that MyWebLog also returns.
    for (const object of objects) {
      if (!object.registration.startsWith("LN-")) continue;
      if (EXCLUDED_REGISTRATIONS.has(object.registration)) continue;

      sections[toSection(object.registration)].push({
        id: object.id,
        registration: object.registration,
        status: toStatus(object.statusId),
      });
    }

    for (const key of Object.keys(sections) as FleetSectionKey[]) {
      sections[key].sort((a, b) =>
        a.registration.localeCompare(b.registration),
      );
    }

    const all = Object.values(sections).flat();

    return {
      sections,
      total: all.length,
      counts: {
        ok: all.filter((a) => a.status === "ok").length,
        anmerkning: all.filter((a) => a.status === "anmerkning").length,
        grounded: all.filter((a) => a.status === "grounded").length,
      },
    };
  }),

  /** Live operational status for Hokksund flyplass (the ENHS object). */
  airfieldStatus: publicProcedure.query(async () => {
    const objects = await fetchObjectsStatus();
    const airfield = objects.find(
      (object) => object.registration === AIRFIELD_REGISTRATION,
    );

    if (!airfield) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `Fant ikke flyplass-status (${AIRFIELD_REGISTRATION}).`,
      });
    }

    return { status: toAirfieldStatus(airfield.statusId) };
  }),
});
