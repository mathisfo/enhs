import { randomInt } from "node:crypto";

/** Starts the Vipps reference, so the treasurer sees what was sold. */
export const GIFT_CARD_REFERENCE_PREFIX = "seilfly-gave-";
// Gift cards bought before the references were marked with the group.
const OLD_GIFT_CARD_REFERENCE_PREFIX = "enhs-gave-";
// No 0/O, 1/I/L, so the code is easy to read out on the phone.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function isGiftCardReference(reference: string): boolean {
  return (
    reference.startsWith(GIFT_CARD_REFERENCE_PREFIX) ||
    reference.startsWith(OLD_GIFT_CARD_REFERENCE_PREFIX)
  );
}

/** A code like DFK-7K3M-Q9PX, printed on the card. */
export function newGiftCardCode(): string {
  const part = () =>
    Array.from(
      { length: 4 },
      () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)],
    ).join("");
  return `DFK-${part()}-${part()}`;
}
