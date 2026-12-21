import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { staffDelivery } from "./emails";

void describe("staffDelivery", () => {
  const intended = ["asl@example.com", "admin@example.com"];

  void it("sends to the intended ASLs and admins without a redirect", () => {
    assert.deepEqual(staffDelivery(intended, undefined), {
      to: intended,
      note: "",
    });
  });

  void it("sends everything to the redirect and names the intended recipients", () => {
    const delivery = staffDelivery(intended, "dev@example.com");
    assert.deepEqual(delivery.to, ["dev@example.com"]);
    assert.match(delivery.note, /asl@example\.com, admin@example\.com/);
  });
});
