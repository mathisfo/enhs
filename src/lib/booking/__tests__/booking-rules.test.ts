import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { canCustomerCancel, isWithinBookingWindow } from "../config";
import { osloDateKey, osloTimeKey, osloToUtc } from "../oslo-time";

void describe("osloToUtc", () => {
  void it("handles winter time (UTC+1)", () => {
    assert.equal(
      osloToUtc("2026-01-15", "10:00").toISOString(),
      "2026-01-15T09:00:00.000Z",
    );
  });

  void it("handles summer time (UTC+2)", () => {
    assert.equal(
      osloToUtc("2026-07-01", "10:00").toISOString(),
      "2026-07-01T08:00:00.000Z",
    );
  });

  void it("handles the days DST starts and ends", () => {
    assert.equal(
      osloToUtc("2026-03-29", "12:00").toISOString(),
      "2026-03-29T10:00:00.000Z",
    );
    assert.equal(
      osloToUtc("2026-10-25", "12:00").toISOString(),
      "2026-10-25T11:00:00.000Z",
    );
  });

  void it("round-trips through the Oslo date/time keys", () => {
    const d = osloToUtc("2026-12-31", "23:30");
    assert.equal(osloDateKey(d), "2026-12-31");
    assert.equal(osloTimeKey(d), "23:30");
  });

  void it("rejects malformed input", () => {
    assert.throws(() => osloToUtc("2026-1-1", "10:00"));
  });
});

void describe("cancellation and booking windows", () => {
  const start = new Date("2026-06-10T10:00:00Z");

  void it("allows customer cancellation only more than 24 hours before", () => {
    assert.equal(
      canCustomerCancel(start, new Date("2026-06-09T09:59:00Z")),
      true,
    );
    assert.equal(
      canCustomerCancel(start, new Date("2026-06-09T10:00:00Z")),
      false,
    );
    assert.equal(
      canCustomerCancel(start, new Date("2026-06-10T09:00:00Z")),
      false,
    );
  });

  void it("closes booking shortly before start", () => {
    assert.equal(
      isWithinBookingWindow(start, new Date("2026-06-09T10:00:00Z")),
      true,
    );
    assert.equal(
      isWithinBookingWindow(start, new Date("2026-06-10T09:30:00Z")),
      false,
    );
  });
});
