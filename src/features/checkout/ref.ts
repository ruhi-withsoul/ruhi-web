/**
 * Order references, e.g. "RUHI-7K3M": short enough to read over the phone.
 * The alphabet leaves out 0/O and 1/I, which are easy to mistake.
 */

export const REF_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const REF_PATTERN = /^RUHI-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;
const LENGTH = 4;

/**
 * A new reference. 32 characters divide 256 evenly, so `byte % 32` is
 * unbiased. `random` is for tests.
 */
export function createOrderRef(
  random: (bytes: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer> = (b) =>
    crypto.getRandomValues(b),
): string {
  const bytes = random(new Uint8Array(LENGTH));
  let code = "";
  for (const byte of bytes) code += REF_ALPHABET[byte % REF_ALPHABET.length];
  return `RUHI-${code}`;
}
