import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createManageToken,
  parseManageToken,
  verifyManageToken,
} from "./token";

const SECRET = "test-secret-test-secret";
const ID = "cm1abcdefghijklmnopqrstu";

void describe("booking manage token", () => {
  void it("verifies a freshly issued token", () => {
    const token = createManageToken(ID, 1, SECRET);
    assert.equal(parseManageToken(token), ID);
    assert.equal(verifyManageToken(token, ID, 1, SECRET), true);
  });

  void it("rejects tokens after the version is bumped", () => {
    const token = createManageToken(ID, 1, SECRET);
    assert.equal(verifyManageToken(token, ID, 2, SECRET), false);
  });

  void it("rejects tokens for another booking or secret", () => {
    const token = createManageToken(ID, 1, SECRET);
    assert.equal(
      verifyManageToken(token, "cm1otherbookingidxxxxxxx", 1, SECRET),
      false,
    );
    assert.equal(
      verifyManageToken(token, ID, 1, "another-secret-value"),
      false,
    );
  });

  void it("does not parse malformed tokens", () => {
    assert.equal(parseManageToken("not-a-token"), null);
    assert.equal(parseManageToken(`${ID}.short`), null);
  });
});
