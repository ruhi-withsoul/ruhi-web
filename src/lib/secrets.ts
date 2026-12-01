import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Compare a provided secret with the expected one in constant time, so the
 * response time leaks nothing about how much of it matched. Hashing first
 * makes both sides the same length.
 */
export function secretsMatch(
  provided: string | null | undefined,
  expected: string,
): boolean {
  if (!provided) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(provided), digest(expected));
}
