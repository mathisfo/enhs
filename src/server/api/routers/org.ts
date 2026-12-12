import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

// Drammen Flyklubb in Enhetsregisteret (Brønnøysundregistrene).
const BRREG_ORG_NUMBER = "979785135";
const BRREG_ROLES_URL = `https://data.brreg.no/enhetsregisteret/api/enheter/${BRREG_ORG_NUMBER}/roller`;

const rolesResponseSchema = z.object({
  rollegrupper: z.array(
    z.object({
      type: z.object({ kode: z.string() }),
      roller: z.array(
        z.object({
          type: z.object({ kode: z.string(), beskrivelse: z.string() }),
          person: z
            .object({
              navn: z.object({
                fornavn: z.string().optional(),
                mellomnavn: z.string().optional(),
                etternavn: z.string().optional(),
              }),
              erDoed: z.boolean().optional(),
            })
            .optional(),
          avregistrert: z.boolean().optional(),
          rekkefolge: z.number().optional(),
        }),
      ),
    }),
  ),
});

export type BoardMember = {
  roleCode: string;
  roleLabel: string;
  name: string;
};

export const orgRouter = createTRPCRouter({
  /** Board (styreleder + styremedlemmer) from Enhetsregisteret, in order. */
  board: publicProcedure.query(async (): Promise<BoardMember[]> => {
    const res = await fetch(BRREG_ROLES_URL, {
      headers: { Accept: "application/json" },
      // Board changes rarely — cache the upstream response for a day.
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `Brønnøysundregistrene svarte med status ${res.status}.`,
      });
    }

    const data = rolesResponseSchema.parse(await res.json());
    const styre = data.rollegrupper.find((group) => group.type.kode === "STYR");
    if (!styre) {
      return [];
    }

    return styre.roller
      .filter(
        (role) => !role.avregistrert && role.person && !role.person.erDoed,
      )
      .sort((a, b) => (a.rekkefolge ?? 0) - (b.rekkefolge ?? 0))
      .map((role) => {
        const navn = role.person?.navn;
        const name = [navn?.fornavn, navn?.mellomnavn, navn?.etternavn]
          .filter(Boolean)
          .join(" ");
        return {
          roleCode: role.type.kode,
          roleLabel: role.type.beskrivelse,
          name,
        };
      });
  }),
});
