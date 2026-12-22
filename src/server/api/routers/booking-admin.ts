import { z } from "zod";

import { withBookingErrors, contactSchema } from "@/server/api/routers/booking";
import { adminProcedure, createTRPCRouter } from "@/server/api/trpc";
import {
  adminCancelBooking,
  adminCompleteBooking,
  adminRefundCompleted,
  adminResendConfirmation,
  adminRetryRelease,
  adminUpdateBooking,
  cancelSlot,
  completeSlot,
  createSlots,
  deleteSlot,
  moveBooking,
  sendPilotDayOverview,
  syncPayment,
  clearPaymentError,
  BookingError,
  updateSlot,
} from "@/server/booking/service";
import {
  adminGiftCardUrl,
  listGiftCards,
  redeemGiftCard,
  refundGiftCard,
  resendGiftCard,
  syncGiftCardPayment,
  unredeemGiftCard,
  updateGiftCardNote,
} from "@/server/booking/gift-cards";
import { getAslPilots } from "@/server/myweblog/asl";
import { isVippsConfigured } from "@/server/payments";
import { type Prisma } from "../../../../generated/prisma";

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ugyldig dato");
const timeKey = z.string().regex(/^\d{2}:\d{2}$/, "Ugyldig klokkeslett");

const slotFields = z.object({
  durationMinutes: z.number().int().min(5).max(480),
  allowAerobatic: z.boolean(),
  bookingOpen: z.boolean(),
  dutyPilots: z
    .array(
      z.object({
        email: z.string().trim().email("Ugyldig e-post til vakthavende ASL"),
        name: z.string().trim().max(120).nullish(),
      }),
    )
    .min(1, "Velg minst én vakthavende ASL")
    .max(8),
  publicNote: z.string().trim().max(1000).nullish(),
  internalNote: z.string().trim().max(2000).nullish(),
});

const reasonSchema = z.enum(["WEATHER", "ADMIN"]);
/** Why the club cancels; shown to the customer, in admin and in the e-mail. */
const clubNoteSchema = z
  .string()
  .trim()
  .min(1, "Skriv en begrunnelse for avlysningen.")
  .max(1000);
const BOOKING_STATUSES = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "PAYMENT_FAILED",
] as const;

function actorOf(user: { name?: string | null; email?: string | null }) {
  return user.name ?? user.email ?? "admin";
}

export const bookingAdminRouter = createTRPCRouter({
  status: adminProcedure.query(() => ({
    vippsConfigured: isVippsConfigured(),
  })),

  listSlots: adminProcedure
    .input(z.object({ from: z.date(), to: z.date() }))
    .query(({ ctx, input }) =>
      ctx.db.bookingSlot.findMany({
        // Cancelled (and deleted) slots are gone from the calendar; their
        // bookings are still listed under «Alle bookinger».
        where: {
          startsAt: { gte: input.from, lt: input.to },
          status: { not: "CANCELLED" },
        },
        include: {
          bookings: { orderBy: { createdAt: "asc" } },
          pilots: { orderBy: { createdAt: "asc" } },
        },
        orderBy: { startsAt: "asc" },
      }),
    ),

  createSlots: adminProcedure
    .input(
      slotFields.extend({
        date: dateKey,
        times: z.array(timeKey).min(1).max(48),
      }),
    )
    .mutation(({ ctx, input }) =>
      withBookingErrors(() => createSlots(input, ctx.session.user.id)),
    ),

  updateSlot: adminProcedure
    .input(
      slotFields.partial().extend({
        id: z.string(),
        date: dateKey.optional(),
        time: timeKey.optional(),
      }),
    )
    .mutation(({ input: { id, ...data } }) =>
      withBookingErrors(() => updateSlot(id, data)),
    ),

  deleteSlot: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input }) => withBookingErrors(() => deleteSlot(input.id))),

  cancelSlot: adminProcedure
    .input(
      z.object({
        id: z.string(),
        reason: reasonSchema,
        note: clubNoteSchema,
      }),
    )
    .mutation(({ ctx, input }) =>
      withBookingErrors(() =>
        cancelSlot(
          input.id,
          input.reason,
          input.note,
          actorOf(ctx.session.user),
        ),
      ),
    ),

  completeSlot: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(() =>
        completeSlot(input.id, actorOf(ctx.session.user)),
      ),
    ),

  /** One overview per ASL of who comes when on the given day. */
  sendPilotDayOverview: adminProcedure
    .input(z.object({ date: dateKey }))
    .mutation(({ input }) =>
      withBookingErrors(() => sendPilotDayOverview(input.date)),
    ),

  /**
   * ASLs that can be duty pilot, from the ASL group in MyWebLog. If MyWebLog
   * isn't configured or fails, previously used pilots are offered instead and
   * the admin may type in others.
   */
  aslPilots: adminProcedure
    .input(z.object({ refresh: z.boolean().default(false) }).optional())
    .query(async ({ ctx, input }) => {
      const result = await getAslPilots({ fresh: input?.refresh });
      if (result.status === "ok") {
        return {
          source: "myweblog" as const,
          message: null,
          pilots: result.pilots,
        };
      }
      const previous = await ctx.db.bookingSlotPilot.findMany({
        distinct: ["email"],
        orderBy: { createdAt: "desc" },
        take: 50,
      });
      return {
        source: "manual" as const,
        message:
          result.status === "unconfigured"
            ? "MyWebLog er ikke konfigurert (MY_WEBLOG_CLIENT_ID og MY_WEBLOG_CLIENT_SECRET)."
            : `Kunne ikke hente ASLer fra MyWebLog: ${result.message}`,
        pilots: previous
          .map((p) => ({
            myweblogUserId: p.myweblogUserId,
            name: p.name ?? p.email,
            email: p.email,
            phone: null as string | null,
          }))
          .sort((a, b) => a.name.localeCompare(b.name, "nb")),
      };
    }),

  listBookings: adminProcedure
    .input(
      z.object({
        status: z.enum(BOOKING_STATUSES).optional(),
        search: z.string().trim().max(200).optional(),
        upcomingOnly: z.boolean().default(false),
        needsAttention: z.boolean().default(false),
        take: z.number().int().min(1).max(500).default(200),
      }),
    )
    .query(({ ctx, input }) => {
      const where: Prisma.BookingWhereInput = {};
      if (input.status) where.status = input.status;
      if (input.upcomingOnly) where.slot = { startsAt: { gte: new Date() } };
      if (input.needsAttention) where.paymentError = { not: null };
      if (input.search) {
        const contains = {
          contains: input.search,
          mode: "insensitive" as const,
        };
        where.OR = [
          { contactName: contains },
          { passengerName: contains },
          { email: contains },
          { phone: contains },
          { reference: contains },
        ];
      }
      return ctx.db.booking.findMany({
        where,
        include: { slot: true },
        orderBy: [{ slot: { startsAt: "asc" } }, { createdAt: "asc" }],
        take: input.take,
      });
    }),

  getBooking: adminProcedure
    .input(z.object({ id: z.string() }))
    .query(({ ctx, input }) =>
      ctx.db.booking.findUnique({
        where: { id: input.id },
        include: { slot: true, events: { orderBy: { createdAt: "desc" } } },
      }),
    ),

  updateBooking: adminProcedure
    .input(
      contactSchema.partial().extend({
        id: z.string(),
        email: z.string().trim().email().optional(),
        internalNote: z.string().trim().max(2000).nullish(),
      }),
    )
    .mutation(({ ctx, input: { id, ...data } }) =>
      withBookingErrors(() =>
        adminUpdateBooking(id, data, actorOf(ctx.session.user)),
      ),
    ),

  cancelBooking: adminProcedure
    .input(
      z.object({
        id: z.string(),
        reason: reasonSchema,
        note: clubNoteSchema,
      }),
    )
    .mutation(({ ctx, input }) =>
      withBookingErrors(async () => {
        const { refunded } = await adminCancelBooking(
          input.id,
          input.reason,
          input.note,
          actorOf(ctx.session.user),
        );
        return { refunded };
      }),
    ),

  completeBooking: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(() =>
        adminCompleteBooking(input.id, actorOf(ctx.session.user)),
      ),
    ),

  refundCompletedBooking: adminProcedure
    .input(z.object({ id: z.string(), note: clubNoteSchema }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(async () => {
        const { refunded } = await adminRefundCompleted(
          input.id,
          input.note,
          actorOf(ctx.session.user),
        );
        return { refunded };
      }),
    ),

  retryRelease: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(() =>
        adminRetryRelease(input.id, actorOf(ctx.session.user)),
      ),
    ),

  moveBooking: adminProcedure
    .input(z.object({ id: z.string(), targetSlotId: z.string() }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(() =>
        moveBooking(input.id, input.targetSlotId, actorOf(ctx.session.user)),
      ),
    ),

  resendConfirmation: adminProcedure
    .input(z.object({ id: z.string(), rotateLink: z.boolean().default(false) }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(() =>
        adminResendConfirmation(
          input.id,
          input.rotateLink,
          actorOf(ctx.session.user),
        ),
      ),
    ),

  syncPayment: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(async () => {
        const booking = await ctx.db.booking.findUnique({
          where: { id: input.id },
        });
        if (!booking) {
          throw new BookingError("NOT_FOUND", "Fant ikke booking.");
        }
        return syncPayment(booking.reference, { strict: true });
      }),
    ),

  clearPaymentError: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(() =>
        clearPaymentError(input.id, actorOf(ctx.session.user)),
      ),
    ),

  // Gavekort uten fast dato --------------------------------------------------

  listGiftCards: adminProcedure.query(async () =>
    (await listGiftCards()).map((g) => ({ ...g, url: adminGiftCardUrl(g) })),
  ),

  redeemGiftCard: adminProcedure
    .input(
      z.object({ id: z.string(), note: z.string().trim().max(500).nullish() }),
    )
    .mutation(({ input }) =>
      withBookingErrors(() => redeemGiftCard(input.id, input.note ?? null)),
    ),

  unredeemGiftCard: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input }) =>
      withBookingErrors(() => unredeemGiftCard(input.id)),
    ),

  refundGiftCard: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input }) => withBookingErrors(() => refundGiftCard(input.id))),

  resendGiftCard: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input }) => withBookingErrors(() => resendGiftCard(input.id))),

  updateGiftCardNote: adminProcedure
    .input(
      z.object({ id: z.string(), note: z.string().trim().max(2000).nullish() }),
    )
    .mutation(({ input }) =>
      withBookingErrors(() => updateGiftCardNote(input.id, input.note ?? null)),
    ),

  syncGiftCard: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      withBookingErrors(async () => {
        const card = await ctx.db.giftCard.findUnique({
          where: { id: input.id },
        });
        if (!card) throw new BookingError("NOT_FOUND", "Fant ikke gavekortet.");
        return syncGiftCardPayment(card.reference, { strict: true });
      }),
    ),
});
