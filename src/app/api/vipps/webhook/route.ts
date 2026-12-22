import { after, type NextRequest, NextResponse } from "next/server";

import { env } from "@/env";
import { syncAnyPayment } from "@/server/booking/gift-cards";
import { verifyVippsWebhook } from "@/server/payments/vipps";

/**
 * Vipps ePayment webhook (register with `npm run vipps:webhook`).
 * The payload is only treated as a signal: the payment is always re-read from
 * Vipps before anything changes, so processing is idempotent.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  if (env.VIPPS_WEBHOOK_SECRET) {
    const url = new URL(req.url);
    const valid = verifyVippsWebhook({
      secret: env.VIPPS_WEBHOOK_SECRET,
      method: "POST",
      pathAndQuery: `${url.pathname}${url.search}`,
      host:
        req.headers.get("x-forwarded-host") ??
        req.headers.get("host") ??
        url.host,
      date: req.headers.get("x-ms-date"),
      contentSha256: req.headers.get("x-ms-content-sha256"),
      authorization: req.headers.get("authorization"),
      rawBody,
    });
    if (!valid) {
      return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    }
  } else {
    console.warn(
      "[vipps-webhook] VIPPS_WEBHOOK_SECRET is not set; signature not verified.",
    );
  }

  let reference: string | undefined;
  try {
    reference = (JSON.parse(rawBody) as { reference?: unknown }).reference as
      | string
      | undefined;
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  if (
    typeof reference !== "string" ||
    !/^[a-zA-Z0-9-]{8,64}$/.test(reference)
  ) {
    return NextResponse.json({ ok: true });
  }

  const ref = reference;
  after(async () => {
    try {
      await syncAnyPayment(ref);
    } catch (error) {
      console.error(`[vipps-webhook] sync failed for ${ref}`, error);
    }
  });

  return NextResponse.json({ ok: true });
}
