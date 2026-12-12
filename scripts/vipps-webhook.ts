/**
 * Manage the Vipps webhook registration for the booking system.
 *
 *   npm run vipps:webhook -- list
 *   npm run vipps:webhook -- register https://enhs.no/api/vipps/webhook
 *   npm run vipps:webhook -- delete <id>
 *
 * Reads VIPPS_* from the environment (and .env if present). After `register`,
 * store the printed secret as VIPPS_WEBHOOK_SECRET – it is only shown once.
 */
import { existsSync } from "node:fs";

import { VippsClient } from "../src/server/payments/vipps";

if (existsSync(".env")) process.loadEnvFile(".env");

const EVENTS = [
  "epayments.payment.authorized.v1",
  "epayments.payment.aborted.v1",
  "epayments.payment.expired.v1",
  "epayments.payment.terminated.v1",
  "epayments.payment.cancelled.v1",
  "epayments.payment.captured.v1",
  "epayments.payment.refunded.v1",
];

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} mangler i miljøet.`);
  return value;
}

async function main() {
  const [command, arg] = process.argv.slice(2);
  const client = new VippsClient({
    clientId: required("VIPPS_CLIENT_ID"),
    clientSecret: required("VIPPS_CLIENT_SECRET"),
    subscriptionKey: required("VIPPS_SUBSCRIPTION_KEY"),
    merchantSerialNumber: required("VIPPS_MERCHANT_SERIAL_NUMBER"),
    environment:
      process.env.VIPPS_ENVIRONMENT === "production" ? "production" : "test",
  });

  switch (command) {
    case "list": {
      console.log(
        JSON.stringify(
          await client.request("GET", "/webhooks/v1/webhooks"),
          null,
          2,
        ),
      );
      break;
    }
    case "register": {
      if (!arg?.startsWith("https://"))
        throw new Error(
          "Oppgi en https-URL, f.eks. https://enhs.no/api/vipps/webhook",
        );
      const res = await client.request<{ id: string; secret: string }>(
        "POST",
        "/webhooks/v1/webhooks",
        {
          url: arg,
          events: EVENTS,
        },
      );
      console.log(`Webhook registrert (id ${res.id}).`);
      console.log(
        `Sett VIPPS_WEBHOOK_SECRET="${res.secret}" i miljøet (vises bare én gang).`,
      );
      break;
    }
    case "delete": {
      if (!arg) throw new Error("Oppgi id for webhooken som skal slettes.");
      await client.request(
        "DELETE",
        `/webhooks/v1/webhooks/${encodeURIComponent(arg)}`,
      );
      console.log(`Webhook ${arg} slettet.`);
      break;
    }
    default:
      console.log(
        "Bruk: npm run vipps:webhook -- list | register <https-url> | delete <id>",
      );
      process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
