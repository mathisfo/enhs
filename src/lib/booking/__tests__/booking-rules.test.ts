import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  bookingLocksAt,
  customerChangeWindow,
  giftCardValidUntilKey,
  isGiftCardExpired,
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

  void it("can't be booked today or tomorrow", () => {
    // The slot is Wednesday 10 June; Monday 8 June is the last day to book.
    assert.equal(
      isWithinBookingWindow(start, new Date("2026-06-08T21:59:00Z")),
      true,
    );
    // 00:00 Tuesday in Oslo (22:00 UTC Monday): the slot is tomorrow.
    assert.equal(
      isWithinBookingWindow(start, new Date("2026-06-08T22:00:00Z")),
      false,
    );
  });

  void it("locks the customer's booking at 20:00 Oslo time the day before", () => {
    // Summer (UTC+2): 20:00 Oslo on 9 June is 18:00 UTC.
    assert.equal(
      bookingLocksAt(start).toISOString(),
      "2026-06-09T18:00:00.000Z",
    );
    // Winter (UTC+1), and a slot just after midnight locks the day before.
    assert.equal(
      bookingLocksAt(new Date("2026-01-01T00:30:00+01:00")).toISOString(),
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

void describe("gift card validity", () => {
  void it("is valid until the same date a year later, in Oslo time", () => {
    // 23:30 UTC on 31 Dec is already 1 January in Oslo.
    assert.equal(
      giftCardValidUntilKey(new Date("2026-12-31T23:30:00Z")),
      "2028-01-01",
    );
    assert.equal(
      giftCardValidUntilKey(new Date("2026-06-15T10:00:00Z")),
      "2027-06-15",
    );
  });

  void it("uses 28 February for a card bought on 29 February", () => {
    assert.equal(
      giftCardValidUntilKey(new Date("2028-02-29T12:00:00Z")),
      "2029-02-28",
    );
  });

  void it("expires at midnight Oslo time after the last day", () => {
    const paid = new Date("2026-06-15T10:00:00Z");
    // 16 June 2027 00:00 in Oslo is 15 June 22:00 UTC (summer time).
    assert.equal(
      isGiftCardExpired(paid, new Date("2027-06-15T21:59:00Z")),
      false,
    );
    assert.equal(
      isGiftCardExpired(paid, new Date("2027-06-15T22:00:00Z")),
      true,
    );
  });
});
