import { type NextRequest, NextResponse } from "next/server";

import { env } from "@/env";
import { reconcileGiftCards } from "@/server/booking/gift-cards";
import { runBookingJobs } from "@/server/booking/service";

export const dynamic = "force-dynamic";

/**
 * Periodic booking housekeeping (see vercel.json): reconciles unpaid bookings
 * with Vipps and sends day-before reminders to customers and duty pilots.
 */
export async function GET(req: NextRequest) {
  if (env.CRON_SECRET) {
    if (req.headers.get("authorization") !== `Bearer ${env.CRON_SECRET}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  } else if (env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "CRON_SECRET not configured" },
      { status: 503 },
    );
  }

  const result = await runBookingJobs();
  const giftCards = await reconcileGiftCards();
  return NextResponse.json({ ...result, giftCards });
}
