import type { Product } from "@/lib/cms";

/**
 * How a product's price and availability read on cards and pages. Pure
 * functions, so every case is unit-tested; components only lay them out.
 */

export type PriceSummary =
  | { kind: "onRequest" }
  /** Options cost different amounts: show the lowest. */
  | { kind: "from"; amount: number }
  | { kind: "single"; amount: number; compareAt: number | null };

type PricedProduct = Pick<
  Product,
  "price" | "compareAtPrice" | "priceOnRequest" | "variants"
>;

/** Summarise a product's price, in paise. */
export function priceSummary(product: PricedProduct): PriceSummary {
  const { price, compareAtPrice, priceOnRequest, variants } = product;
  if (priceOnRequest || price === null) return { kind: "onRequest" };

  // With options, what you can buy is the options' prices (an option with
  // no price of its own costs the product price).
  const prices =
    variants.length > 0 ? variants.map((v) => v.price ?? price) : [price];
  const lowest = Math.min(...prices);
  if (lowest !== Math.max(...prices)) return { kind: "from", amount: lowest };
  return {
    kind: "single",
    amount: lowest,
    // The "was" price belongs to the product price, not a different one.
    compareAt: lowest === price ? compareAtPrice : null,
  };
}

type NotedProduct = Pick<
  Product,
  "availability" | "leadTimeDays" | "minOrderQty"
>;

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/**
 * Short notes under a product's price, e.g. ["Made to order · ready in
 * 2 days", "Min. 25"]. Ready-to-send products with no minimum have none.
 */
export function productNotes({
  availability,
  leadTimeDays,
  minOrderQty,
}: NotedProduct): string[] {
  const notes: string[] = [];
  if (availability === "soldOut") notes.push("Sold out");
  if (availability === "madeToOrder") {
    notes.push(
      leadTimeDays
        ? `Made to order · ready in ${days(leadTimeDays)}`
        : "Made to order",
    );
  }
  if (minOrderQty > 1) notes.push(`Min. ${minOrderQty}`);
  return notes;
}
