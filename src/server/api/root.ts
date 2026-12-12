import { bookingRouter } from "@/server/api/routers/booking";
import { bookingAdminRouter } from "@/server/api/routers/booking-admin";
import { fleetRouter } from "@/server/api/routers/fleet";
import { newsRouter } from "@/server/api/routers/news";
import { orgRouter } from "@/server/api/routers/org";
import { postRouter } from "@/server/api/routers/post";
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  post: postRouter,
  news: newsRouter,
  fleet: fleetRouter,
  org: orgRouter,
  booking: bookingRouter,
  bookingAdmin: bookingAdminRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
