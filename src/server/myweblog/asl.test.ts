import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { extractAslPilots, isAslGroup } from "./asl";

/** A user as GET /users?include=user_groups,email,phone returns it (v5). */
const myweblogUser = (
  id: number,
  firstName: string,
  userGroups: { id: number; name: string }[],
  overrides: Record<string, unknown> = {},
) => ({
  id,
  name: `${firstName} Hansen`,
  first_name: firstName,
  last_name: "Hansen",
  active: true,
  email: [
    {
      address: `${firstName.toLowerCase()}@example.com`,
      invalid: false,
      invalid_reason: null,
    },
  ],
  phone: {
    home: null,
    work: null,
    mobile: { e164: null, country: null },
  },
  user_groups: userGroups,
  ...overrides,
});

const ASL_GROUP = { id: 7, name: "ASL" };
const MEMBER_GROUP = { id: 1, name: "Medlem" };

void describe("isAslGroup", () => {
  void it("matches the group name case-insensitively", () => {
    assert.equal(isAslGroup({ name: "asl" }, "ASL"), true);
    assert.equal(isAslGroup({ name: "Medlem" }, "ASL"), false);
  });

  void it("matches a numeric group id", () => {
    assert.equal(isAslGroup({ id: 7, name: "Whatever" }, "7"), true);
    assert.equal(isAslGroup({ id: 8, name: "7" }, "7"), false);
  });

  void it("accepts the spelled-out name for the default group", () => {
    assert.equal(isAslGroup({ name: "Ansvarlig seilflyger" }, "ASL"), true);
    assert.equal(isAslGroup({ name: "Ansvarlig seilflyger" }, "Lærer"), false);
  });
});

void describe("extractAslPilots", () => {
  void it("returns only ASL members, sorted by name", () => {
    const pilots = extractAslPilots([
      myweblogUser(1, "Øystein", [MEMBER_GROUP, ASL_GROUP]),
      myweblogUser(2, "Anne", [ASL_GROUP], {
        phone: {
          home: null,
          work: null,
          mobile: { e164: "+4790000000", country: "NO" },
        },
      }),
      myweblogUser(3, "Per", [MEMBER_GROUP]),
      "not a user",
    ]);
    assert.deepEqual(pilots, [
      {
        myweblogUserId: "2",
        name: "Anne Hansen",
        email: "anne@example.com",
        phone: "+4790000000",
      },
      {
        myweblogUserId: "1",
        name: "Øystein Hansen",
        email: "øystein@example.com",
        phone: null,
      },
    ]);
  });

  void it("keeps ASLs without an e-mail address, with email null", () => {
    const [pilot] = extractAslPilots([
      myweblogUser(1, "Kari", [ASL_GROUP], { email: [] }),
    ]);
    assert.equal(pilot?.email, null);
    assert.equal(pilot?.name, "Kari Hansen");
  });

  void it("skips addresses MyWebLog has marked invalid", () => {
    const [pilot] = extractAslPilots([
      myweblogUser(1, "Kari", [ASL_GROUP], {
        email: [
          {
            address: "gammel@example.com",
            invalid: true,
            invalid_reason: "Bounce",
          },
          { address: "kari@example.com", invalid: false, invalid_reason: null },
        ],
      }),
    ]);
    assert.equal(pilot?.email, "kari@example.com");
  });

  void it("lowercases e-mail and dedupes by user id", () => {
    const mixedCaseEmail = [
      { address: "Ola@Example.COM", invalid: false, invalid_reason: null },
    ];
    const pilots = extractAslPilots([
      myweblogUser(1, "Ola", [ASL_GROUP], { email: mixedCaseEmail }),
      myweblogUser(1, "Ola", [ASL_GROUP], { email: mixedCaseEmail }),
    ]);
    assert.equal(pilots.length, 1);
    assert.equal(pilots[0]?.email, "ola@example.com");
  });

  void it("supports a configured group id and falls back to first and last name", () => {
    const pilots = extractAslPilots(
      [
        myweblogUser(42, "Nils", [{ id: 12, name: "Instruktør" }], {
          name: null,
          last_name: "Nilsen",
        }),
      ],
      "12",
    );
    assert.equal(pilots[0]?.myweblogUserId, "42");
    assert.equal(pilots[0]?.name, "Nils Nilsen");
    assert.equal(pilots[0]?.email, "nils@example.com");
  });
});
