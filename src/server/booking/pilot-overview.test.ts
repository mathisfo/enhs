import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type PilotDaySlot, pilotOverviewText } from "./emails";

function slot(
  time: string,
  bookings: { status: string; passengerName: string }[],
): PilotDaySlot {
  return {
    startsAt: new Date(`2026-12-28T${time}:00+01:00`),
    durationMinutes: 30,
    capacity: 3,
    status: "OPEN",
    pilots: [{ email: "asl@example.com", name: "Test ASL" }],
    bookings: bookings.map((b) => ({
      ...b,
      experienceType: "STANDARD",
      passengerWeightKg: 80,
      contactName: "Kontakt",
      phone: "40000000",
      email: "kunde@example.com",
      comment: null,
    })),
  } as unknown as PilotDaySlot;
}

void describe("pilotOverviewText", () => {
  void it("lists only slots where someone is coming", () => {
    const text = pilotOverviewText([
      slot("10:00", []),
      slot("12:00", [{ status: "CONFIRMED", passengerName: "Kari" }]),
      slot("14:00", [{ status: "CANCELLED", passengerName: "Ola" }]),
    ]);
    assert.match(text, /12:00/);
    assert.match(text, /Kari/);
    assert.doesNotMatch(text, /10:00/);
    assert.doesNotMatch(text, /14:00|Ola/);
    assert.doesNotMatch(text, /Ingen bookinger ennå|booket/);
  });

  void it("says so when nobody is coming", () => {
    assert.equal(pilotOverviewText([slot("10:00", [])]), "Ingen bookinger.");
  });
});
