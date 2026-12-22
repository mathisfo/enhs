import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isGiftCardReference, newGiftCardCode } from "./gift-card-code";
import {
  createGiftCardToken,
  createManageToken,
  verifyGiftCardToken,
  verifyManageToken,
} from "./token";

const SECRET = "test-secret-test-secret";
const ID = "cm1abcdefghijklmnopqrstu";

void describe("gift card code", () => {
  void it("looks like DFK-XXXX-XXXX without look-alike characters", () => {
    for (let i = 0; i < 200; i++) {
      const code = newGiftCardCode();
      assert.match(code, /^DFK-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
      assert.doesNotMatch(code.slice(4), /[01OIL]/);
    }
  });

  void it("tells gift card payments from bookings", () => {
    assert.equal(isGiftCardReference("seilfly-gave-0a1b2c3d4e5f"), true);
    assert.equal(isGiftCardReference("seilfly-20261222-2757dda758"), false);
    // References from before they were marked with the group.
    assert.equal(isGiftCardReference("enhs-gave-0a1b2c3d4e5f"), true);
    assert.equal(isGiftCardReference("enhs-20261222-2757dda758"), false);
  });
});

void describe("gift card token", () => {
  void it("verifies its own token", () => {
    const token = createGiftCardToken(ID, 1, SECRET);
    assert.equal(verifyGiftCardToken(token, ID, 1, SECRET), true);
    assert.equal(verifyGiftCardToken(token, ID, 2, SECRET), false);
  });

  void it("cannot be used as a booking link, or the other way round", () => {
    const gift = createGiftCardToken(ID, 1, SECRET);
    const booking = createManageToken(ID, 1, SECRET);
    assert.notEqual(gift, booking);
    assert.equal(verifyManageToken(gift, ID, 1, SECRET), false);
    assert.equal(verifyGiftCardToken(booking, ID, 1, SECRET), false);
  });
});
