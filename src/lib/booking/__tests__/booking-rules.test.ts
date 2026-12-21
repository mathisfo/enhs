import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  bookingClosesAt,
  customerChangeWindow,
  isWithinBookingWindow,
} from "../booking-window";
import { canCustomerCancel } from "../config";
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

  void it("allows customer cancellation only more than 48 hours before", () => {
    assert.equal(
      canCustomerCancel(start, new Date("2026-06-08T09:59:00Z")),
      true,
    );
    assert.equal(
      canCustomerCancel(start, new Date("2026-06-08T10:00:00Z")),
      false,
    );
    assert.equal(
      canCustomerCancel(start, new Date("2026-06-09T09:00:00Z")),
      false,
    );
  });

  void it("closes booking at 20:00 Oslo time the day before", () => {
    // Summer (UTC+2): 20:00 Oslo on 9 June is 18:00 UTC.
    assert.equal(
      bookingClosesAt(start).toISOString(),
      "2026-06-09T18:00:00.000Z",
    );
    assert.equal(
      isWithinBookingWindow(start, new Date("2026-06-09T17:59:00Z")),
      true,
    );
    assert.equal(
      isWithinBookingWindow(start, new Date("2026-06-09T18:00:00Z")),
      false,
    );
    // Winter (UTC+1), and a slot just after midnight still closes the day before.
    assert.equal(
      bookingClosesAt(new Date("2026-01-01T00:30:00+01:00")).toISOString(),
      "2025-12-31T19:00:00.000Z",
    );
  });
});

void describe("customerChangeWindow", () => {
  // Wednesday 10 June 2026 12:00 Oslo (10:00 UTC); locks Tuesday 20:00 Oslo.
  const start = new Date("2026-06-10T10:00:00Z");

  void it("is free more than 48 hours before", () => {
    assert.equal(
      customerChangeWindow(start, new Date("2026-06-08T09:59:00Z")),
      "free",
    );
  });

  void it("only allows cancelling without refund within 48 hours", () => {
    assert.equal(
      customerChangeWindow(start, new Date("2026-06-08T10:00:00Z")),
      "lateCancelOnly",
    );
    assert.equal(
      customerChangeWindow(start, new Date("2026-06-09T17:59:00Z")),
      "lateCancelOnly",
    );
  });

  void it("locks at 20:00 Oslo time the day before", () => {
    assert.equal(
      customerChangeWindow(start, new Date("2026-06-09T18:00:00Z")),
      "locked",
    );
  });
});
