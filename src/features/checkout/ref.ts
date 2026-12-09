/**
 * References, e.g. "RUHI-7K3M" for an order and "ENQ-7K3M" for an enquiry:
 * short enough to read over the phone. The alphabet leaves out 0/O and
 * 1/I, which are easy to mistake.
 */

export const REF_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const REF_PATTERN = /^RUHI-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;
export const ENQUIRY_REF_PATTERN =
  /^ENQ-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;
const LENGTH = 4;

type Random = (bytes: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer>;

const cryptoRandom: Random = (bytes) => crypto.getRandomValues(bytes);

/**
 * `prefix`, a dash and four characters. 32 characters divide 256 evenly,
 * so `byte % 32` is unbiased.
 */
function createRef(prefix: string, random: Random): string {
  const bytes = random(new Uint8Array(LENGTH));
  let code = "";
  for (const byte of bytes) code += REF_ALPHABET[byte % REF_ALPHABET.length];
  return `${prefix}-${code}`;
}

/**
 * A ref as people type it: any case, with or without "RUHI-", spaces
 * around. "7k3m", "ruhi 7k3m" and "RUHI-7K3M" are all "RUHI-7K3M". Null
 * if it can't be one.
 */
export function normaliseRef(value: string): string | null {
  const code = value
    .trim()
    .toUpperCase()
    .replace(/^RUHI[\s-]*/, "");
  const ref = `RUHI-${code}`;
  return REF_PATTERN.test(ref) ? ref : null;
}

/** A new order reference. `random` is for tests. */
export function createOrderRef(random: Random = cryptoRandom): string {
  return createRef("RUHI", random);
}

/**
 * A new enquiry reference. A different prefix, so the team never mistakes
 * an enquiry for an order. `random` is for tests.
 */
export function createEnquiryRef(random: Random = cryptoRandom): string {
  return createRef("ENQ", random);
}
