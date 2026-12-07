import type { BagLineInput } from "@/features/checkout/types";
import { lineKey, type BagLine } from "./bag-store";

/**
 * A bag line as the server takes it: ids, fillings and quantity, plus the
 * unit price the customer last saw when `seen` has one (only to say it
 * changed). Nothing else leaves the browser.
 */
export function toLineInput(
  { productId, variantId, fillings, qty }: BagLine,
  seen: Readonly<Record<string, number | null>> = {},
): BagLineInput {
  const key = lineKey({ productId, variantId, fillings });
  return {
    productId,
    ...(variantId && { variantId }),
    ...(fillings && { fillings }),
    qty,
    ...(key in seen && { seenPrice: seen[key] }),
  };
}
