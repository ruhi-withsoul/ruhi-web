/** Most anyone can order in one line. Larger orders: message us. */
export const MAX_QUANTITY = 999;

/** A whole quantity within [min, max]; non-numbers become `min`. */
export function clampQuantity(
  value: number,
  min: number,
  max: number = MAX_QUANTITY,
): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/**
 * What someone typed, as a quantity: digits only (spaces ignored), then
 * clamped. "" or "abc" become `min`.
 */
export function parseQuantity(
  text: string,
  min: number,
  max: number = MAX_QUANTITY,
): number {
  const digits = text.replace(/\s+/g, "");
  if (!/^\d+$/.test(digits)) return min;
  return clampQuantity(Number(digits), min, max);
}
