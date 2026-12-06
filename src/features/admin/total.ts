import { formatPrice } from "@/lib/format";

/**
 * An order's total in words: "₹1,300", "₹1,300 + price on request", or
 * "Price on request" when nothing had a price. `short` drops to "₹1,300 +"
 * for tight rows.
 */
export function totalLabel(
  subtotal: number,
  hasPriceOnRequest: boolean,
  { short = false }: { short?: boolean } = {},
): string {
  if (!hasPriceOnRequest) return formatPrice(subtotal);
  if (subtotal === 0) return short ? "On request" : "Price on request";
  return `${formatPrice(subtotal)} + ${short ? "" : "price on request"}`.trim();
}
