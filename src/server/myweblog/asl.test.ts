import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { extractAslPilots, isAslGroup } from "./asl";

const user = (
  id: number,
  first: string,
  groups: Record<string, unknown>[],
  extra: Record<string, unknown> = {},
) => ({
  id,
  first_name: first,
  last_name: "Hansen",
  email: `${first.toLowerCase()}@example.com`,
  user_groups: groups,
  ...extra,
});

const ASL = { id: 7, name: "ASL" };
const MEMBER = { id: 1, name: "Medlem" };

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
      user(1, "Øystein", [MEMBER, ASL]),
      user(2, "Anne", [ASL], { mobile: "+47 900 00 000" }),
      user(3, "Per", [MEMBER]),
      "not a user",
    ]);
    assert.deepEqual(pilots, [
      {
        myweblogUserId: "2",
        name: "Anne Hansen",
        email: "anne@example.com",
        phone: "+47 900 00 000",
      },
      {
        myweblogUserId: "1",
        name: "Øystein Hansen",
        email: "øystein@example.com",
        phone: null,
      },
    ]);
  });

  void it("keeps ASLs without a valid e-mail, with email null", () => {
    const [pilot] = extractAslPilots([user(1, "Kari", [ASL], { email: "" })]);
    assert.equal(pilot?.email, null);
    assert.equal(pilot?.name, "Kari Hansen");
  });

  void it("lowercases e-mail and dedupes by user id", () => {
    const pilots = extractAslPilots([
      user(1, "Ola", [ASL], { email: "Ola@Example.COM" }),
      user(1, "Ola", [ASL], { email: "Ola@Example.COM" }),
    ]);
    assert.equal(pilots.length, 1);
    assert.equal(pilots[0]?.email, "ola@example.com");
  });

  void it("supports a configured group id and alternative field names", () => {
    const pilots = extractAslPilots(
      [
        {
          user_id: "42",
          name: "Nils Nilsen",
          email_address: "nils@example.com",
          groups: [{ group_id: "12", group_name: "Instruktør" }],
        },
      ],
      "12",
    );
    assert.equal(pilots[0]?.myweblogUserId, "42");
    assert.equal(pilots[0]?.name, "Nils Nilsen");
    assert.equal(pilots[0]?.email, "nils@example.com");
  });
});
