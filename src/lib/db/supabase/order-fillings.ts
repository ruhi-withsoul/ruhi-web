import { z } from "zod";
import type { OrderFilling } from "../types";

/**
 * order_items.fillings as read back: what went in a fill-your-own line,
 * or null for any other line. The id and price stay in the row for the
 * record; orders show name and quantity.
 */
export const fillingsColumn = z
  .array(z.object({ name: z.string(), qty: z.number().int() }))
  .nullable();

/** The column as a line's fillings: empty for a line that has none. */
export function toOrderFillings(
  value: z.infer<typeof fillingsColumn>,
): OrderFilling[] {
  return (value ?? []).map(({ name, qty }) => ({ name, qty }));
}
