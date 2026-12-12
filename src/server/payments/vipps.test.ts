import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { describe, it } from "node:test";

import { toMsisdn, verifyVippsWebhook } from "./vipps";

function signedRequest(secret: string, body: string) {
  const date = "Thu, 30 Mar 2023 08:38:32 GMT";
  const contentSha256 = createHash("sha256").update(body).digest("base64");
  const toSign = `POST\n/api/vipps/webhook\n${date};enhs.no;${contentSha256}`;
  const signature = createHmac("sha256", secret)
    .update(toSign)
    .digest("base64");
  return {
    secret,
    method: "POST",
    pathAndQuery: "/api/vipps/webhook",
    host: "enhs.no",
    date,
    contentSha256,
    authorization: `HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature=${signature}`,
    rawBody: body,
  };
}

void describe("verifyVippsWebhook", () => {
  const body = JSON.stringify({
    reference: "enhs-20260610-abc123",
    name: "AUTHORIZED",
  });

  void it("accepts a correctly signed delivery", () => {
    assert.equal(verifyVippsWebhook(signedRequest("s3cret", body)), true);
  });

  void it("rejects a tampered body", () => {
    assert.equal(
      verifyVippsWebhook({
        ...signedRequest("s3cret", body),
        rawBody: `${body} `,
      }),
      false,
    );
  });

  void it("rejects a wrong secret or missing headers", () => {
    assert.equal(
      verifyVippsWebhook({ ...signedRequest("s3cret", body), secret: "other" }),
      false,
    );
    assert.equal(
      verifyVippsWebhook({
        ...signedRequest("s3cret", body),
        authorization: null,
      }),
      false,
    );
  });
});

void describe("toMsisdn", () => {
  void it("normalizes Norwegian mobile numbers", () => {
    assert.equal(toMsisdn("912 34 567"), "4791234567");
    assert.equal(toMsisdn("+47 41234567"), "4741234567");
    assert.equal(toMsisdn("0047 41234567"), "4741234567");
  });

  void it("ignores numbers it cannot normalize", () => {
    assert.equal(toMsisdn("+46 70 123 45 67"), undefined);
  });
});
