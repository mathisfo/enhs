import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { hasAdminAccess, normalizeMemberNumber } from "./admin-access";

void describe("admin access", () => {
  void it("ignores the club prefix on member numbers", () => {
    assert.equal(normalizeMemberNumber("311-121337"), "121337");
    assert.equal(normalizeMemberNumber(" 121337 "), "121337");
  });

  void it("lets member 121337 in, with or without the club prefix", () => {
    assert.equal(hasAdminAccess("121337"), true);
    assert.equal(hasAdminAccess("311-121337"), true);
  });

  void it("keeps other members out", () => {
    assert.equal(hasAdminAccess("999999"), false);
    assert.equal(hasAdminAccess(null), false);
  });
});
