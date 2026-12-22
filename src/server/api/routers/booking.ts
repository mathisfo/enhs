import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  EXPERIENCE_TYPES,
  MAX_PASSENGER_WEIGHT_KG,
} from "@/lib/booking/config";
import {
  BookingError,
  cancelBookingAsCustomer,
  createBooking,
  getBookingForCustomer,
  listAvailability,
  rescheduleAsCustomer,
  resendManageLinks,
  syncPayment,
  toCustomerView,
  updateBookingAsCustomer,
} from "@/server/booking/service";
import {
  createGiftCard,
  getGiftCardByToken,
  syncAnyPayment,
  syncGiftCardPayment,
  toGiftCardView,
} from "@/server/booking/gift-cards";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import { getMockPaymentProvider } from "@/server/payments";

/** Maps domain errors to tRPC errors so the UI gets the Norwegian message. */
export async function withBookingErrors<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof BookingError) {
      throw new TRPCError({ code: error.code, message: error.message });
    }
    throw error;
  }
}

const trimmed = (max: number) => z.string().trim().min(1, "Påkrevd").max(max);

export const contactSchema = z.object({
  contactName: trimmed(120),
  phone: z
    .string()
    .trim()
    .min(8, "Ugyldig telefonnummer")
    .max(20)
    .regex(/^[+\d\s()-]+$/, "Ugyldig telefonnummer"),
  passengerName: trimmed(120),
  passengerWeightKg: z
    .number()
    .int()
    .min(20, "Ugyldig vekt")
    .max(MAX_PASSENGER_WEIGHT_KG, `Maks vekt er ${MAX_PASSENGER_WEIGHT_KG} kg`),
  comment: z.string().trim().max(2000).nullish(),
});

const accessSchema = z.object({
  token: z.string().min(10).max(200),
  email: z.string().trim().email(),
});

const MAX_RANGE_MS = 100 * 86_400_000;

export const bookingRouter = createTRPCRouter({
  /** Released slots in a date range, with remaining capacity. */
  availability: publicProcedure
    .input(z.object({ from: z.date(), to: z.date() }))
    .query(({ input }) => {
      if (
        input.to <= input.from ||
        input.to.getTime() - input.from.getTime() > MAX_RANGE_MS
      ) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Ugyldig periode.",
        });
      }
      return listAvailability(input.from, input.to);
    }),

  create: publicProcedure
    .input(
      contactSchema.extend({
        slotId: z.string().min(1),
        experienceType: z.enum(EXPERIENCE_TYPES),
        email: z.string().trim().email("Ugyldig e-postadresse").max(200),
        acceptTerms: z.literal(true, {
          errorMap: () => ({ message: "Du må godta vilkårene" }),
        }),
      }),
    )
    .mutation(({ input }) => withBookingErrors(() => createBooking(input))),

  /** Opens a booking with the token from the link plus the customer's e-mail. */
  get: publicProcedure
    .input(accessSchema)
    .query(({ input }) =>
      withBookingErrors(async () =>
        toCustomerView(await getBookingForCustomer(input.token, input.email)),
      ),
    ),

  /** Polls Vipps for the latest payment status (used after returning from Vipps). */
  refreshPayment: publicProcedure.input(accessSchema).mutation(({ input }) =>
    withBookingErrors(async () => {
      const booking = await getBookingForCustomer(input.token, input.email);
      if (
        booking.status === "PENDING_PAYMENT" ||
        booking.status === "PAYMENT_FAILED"
      ) {
        await syncPayment(booking.reference, { minIntervalMs: 3000 });
      }
      return toCustomerView(
        await getBookingForCustomer(input.token, input.email),
      );
    }),
  ),

  update: publicProcedure
    .input(accessSchema.extend({ data: contactSchema }))
    .mutation(({ input }) =>
      withBookingErrors(async () =>
        toCustomerView(
          await updateBookingAsCustomer(input.token, input.email, input.data),
        ),
      ),
    ),

  cancel: publicProcedure.input(accessSchema).mutation(({ input }) =>
    withBookingErrors(async () => {
      const { booking, refunded } = await cancelBookingAsCustomer(
        input.token,
        input.email,
      );
      return { booking: toCustomerView(booking), refunded };
    }),
  ),

  reschedule: publicProcedure
    .input(accessSchema.extend({ targetSlotId: z.string().min(1) }))
    .mutation(({ input }) =>
      withBookingErrors(async () =>
        toCustomerView(
          await rescheduleAsCustomer(
            input.token,
            input.email,
            input.targetSlotId,
          ),
        ),
      ),
    ),

  /** Always succeeds so it can't be used to discover which e-mails have bookings. */
  resendLinks: publicProcedure
    .input(z.object({ email: z.string().trim().email() }))
    .mutation(async ({ input }) => {
      await resendManageLinks(input.email);
      return { ok: true };
    }),

  /** Buys a gift card without a date; paid (captured) as soon as approved. */
  createGiftCard: publicProcedure
    .input(
      z.object({
        experienceType: z.enum(EXPERIENCE_TYPES),
        buyerName: trimmed(120),
        email: z.string().trim().email("Ugyldig e-postadresse").max(200),
        phone: contactSchema.shape.phone,
        recipientName: trimmed(120),
        greeting: z.string().trim().max(300).nullish(),
        acceptTerms: z.literal(true, {
          errorMap: () => ({ message: "Du må godta vilkårene" }),
        }),
      }),
    )
    .mutation(({ input }) => withBookingErrors(() => createGiftCard(input))),

  /** The gift card page: opened with the link alone, so it can be printed. */
  giftCard: publicProcedure
    .input(z.object({ token: z.string().min(10).max(200) }))
    .query(({ input }) =>
      withBookingErrors(async () =>
        toGiftCardView(await getGiftCardByToken(input.token)),
      ),
    ),

  /** Polls Vipps after the buyer returns, until the card is paid. */
  refreshGiftCard: publicProcedure
    .input(z.object({ token: z.string().min(10).max(200) }))
    .mutation(({ input }) =>
      withBookingErrors(async () => {
        const card = await getGiftCardByToken(input.token);
        if (card.status === "PENDING_PAYMENT") {
          await syncGiftCardPayment(card.reference, { minIntervalMs: 3000 });
        }
        return toGiftCardView(await getGiftCardByToken(input.token));
      }),
    ),

  /** Development only: simulates approving/aborting in the Vipps app. */
  mockPayment: publicProcedure
    .input(z.object({ reference: z.string(), approve: z.boolean() }))
    .mutation(async ({ input }) => {
      const mock = getMockPaymentProvider();
      if (!mock) throw new TRPCError({ code: "NOT_FOUND" });
      mock.resolve(input.reference, input.approve);
      await syncAnyPayment(input.reference);
      return { ok: true };
    }),
});
