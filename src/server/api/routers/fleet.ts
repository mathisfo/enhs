import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { env } from "@/env";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

const MYWEBLOG_STATUS_URL = "https://api.myweblog.se/main/v4/objects/status/";

/** MyWebLog registration for Hokksund flyplass (the airfield object). */
const AIRFIELD_REGISTRATION = "ENHS";

/** Registrations to hide from the fleet (e.g. aircraft no longer in the club). */
const EXCLUDED_REGISTRATIONS = new Set(["LN-GUD"]);

const responseSchema = z.object({
  objects_status: z.array(
    z.object({
      id: z.number(),
      registration: z.string(),
      category_id: z.number(),
      status_id: z.number(),
    }),
  ),
});

export type AircraftStatus = "ok" | "anmerkning" | "grounded";
export type FleetSectionKey = "seilfly" | "motorfly" | "sportsfly";
export type AirfieldStatus = "open" | "restricted" | "closed";

export type Aircraft = {
  id: number;
  registration: string;
  status: AircraftStatus;
};

/** Fetch and validate the raw objects status list from MyWebLog. */
async function fetchObjectsStatus() {
  const apiKey = env.MY_WEBLOG_OBJECTS_AND_BOOKINGS_API_KEY;
  if (!apiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "MY_WEBLOG_OBJECTS_AND_BOOKINGS_API_KEY er ikke satt.",
    });
  }

  const res = await fetch(MYWEBLOG_STATUS_URL, {
    headers: { Authorization: `Bearer ${apiKey}` },
    // Cache the upstream response for 5 minutes so we don't hammer MyWebLog.
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `MyWebLog svarte med status ${res.status}.`,
    });
  }

  return responseSchema.parse(await res.json()).objects_status;
}

/** status_id → aircraft status badge (0 = OK, 1 = Anmerkning, 2 = Grounded). */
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

/** status_id → airfield status (0 = Åpen, 1 = Åpen med restriksjoner, 2 = Stengt). */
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
        status: toStatus(object.status_id),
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

    return { status: toAirfieldStatus(airfield.status_id) };
  }),
});
