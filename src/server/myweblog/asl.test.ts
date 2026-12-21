import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { activeGroupMemberIds, sortAslPilots, toAslPilot } from "./asl";

/** A user as GET /users/{id}?include=email,phone returns it (v5). */
const myweblogUser = (
  id: number,
  firstName: string,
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
  ...overrides,
});

void describe("activeGroupMemberIds", () => {
  void it("returns the active members of GET /user-groups/{id}?include=users", () => {
    const aslUserGroup = {
      id: 853,
      name: "Seil Instruktører",
      users: [
        { id: 11, name: "Anne Hansen", member_number: "007", active: true },
        { id: 12, name: "Per Hansen", member_number: "008", active: false },
        { id: 13, name: "Kari Hansen", member_number: null, active: true },
      ],
    };
    assert.deepEqual(activeGroupMemberIds(aslUserGroup), [11, 13]);
  });

  void it("fails when the group came back without users", () => {
    assert.throws(() => activeGroupMemberIds({ id: 853, name: "Seil" }));
  });
});

void describe("toAslPilot", () => {
  void it("reads name, e-mail and mobile from a v5 user", () => {
    assert.deepEqual(
      toAslPilot(
        myweblogUser(2, "Anne", {
          phone: {
            home: null,
            work: null,
            mobile: { e164: "+4790000000", country: "NO" },
          },
        }),
      ),
      {
        myweblogUserId: "2",
        name: "Anne Hansen",
        email: "anne@example.com",
        phone: "+4790000000",
      },
    );
  });

  void it("keeps ASLs without an e-mail address, with email null", () => {
    const pilot = toAslPilot(myweblogUser(1, "Kari", { email: [] }));
    assert.equal(pilot?.email, null);
    assert.equal(pilot?.name, "Kari Hansen");
  });

  void it("skips addresses MyWebLog has marked invalid and lowercases", () => {
    const pilot = toAslPilot(
      myweblogUser(1, "Kari", {
        email: [
          {
            address: "gammel@example.com",
            invalid: true,
            invalid_reason: "Bounce",
          },
          { address: "Kari@Example.COM", invalid: false, invalid_reason: null },
        ],
      }),
    );
    assert.equal(pilot?.email, "kari@example.com");
  });

  void it("falls back to first and last name", () => {
    const pilot = toAslPilot(
      myweblogUser(42, "Nils", { name: null, last_name: "Nilsen" }),
    );
    assert.equal(pilot?.name, "Nils Nilsen");
  });

  void it("ignores anything that is not a user with a name", () => {
    assert.equal(toAslPilot("not a user"), null);
    assert.equal(
      toAslPilot(
        myweblogUser(3, "X", { name: null, first_name: null, last_name: null }),
      ),
      null,
    );
  });
});

void describe("sortAslPilots", () => {
  void it("sorts by name and dedupes by MyWebLog user id", () => {
    const pilots = sortAslPilots([
      toAslPilot(myweblogUser(1, "Øystein")),
      toAslPilot(myweblogUser(2, "Anne")),
      toAslPilot(myweblogUser(2, "Anne")),
      null,
    ]);
    assert.deepEqual(
      pilots.map((pilot) => pilot.name),
      ["Anne Hansen", "Øystein Hansen"],
    );
  });
});
