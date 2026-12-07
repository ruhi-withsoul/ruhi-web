import type { Product } from "@/lib/cms";
import { cheapestFilling } from "@/lib/fillings";
import { formatPrice } from "@/lib/format";

/**
 * How a product's price and availability read on cards and pages. Pure
 * functions, so every case is unit-tested; components only lay them out.
 */

type PriceSummary =
  | { kind: "onRequest" }
  /** Options or fillings cost different amounts: show the lowest. */
  | { kind: "from"; amount: number }
  | { kind: "single"; amount: number; compareAt: number | null };

type PricedProduct = Pick<
  Product,
  "price" | "compareAtPrice" | "priceOnRequest" | "variants"
> &
  // Optional so a plain price (no fillings) still fits.
  Partial<Pick<Product, "fillings">>;

/** Summarise a product's price, in paise. */
export function priceSummary(product: PricedProduct): PriceSummary {
  const { price, compareAtPrice, priceOnRequest, variants } = product;
  if (priceOnRequest || price === null) return { kind: "onRequest" };

  // With options, what you can buy is the options' prices (an option with
  // no price of its own costs the product price).
  const prices =
    variants.length > 0 ? variants.map((v) => v.price ?? price) : [price];
  const lowest = Math.min(...prices);
  // Fill your own: the least it can be is the cheapest option with the
  // cheapest filling that can be chosen (at least one must be).
  if (product.fillings) {
    return {
      kind: "from",
      amount: lowest + (cheapestFilling(product.fillings) ?? 0),
    };
  }
  if (lowest !== Math.max(...prices)) return { kind: "from", amount: lowest };
  return {
    kind: "single",
    amount: lowest,
    // The "was" price belongs to the product price, not a different one.
    compareAt: lowest === price ? compareAtPrice : null,
  };
}

/** The price as plain text: "₹1,250", "From ₹350" or "Price on request". */
export function priceText(product: PricedProduct): string {
  const summary = priceSummary(product);
  switch (summary.kind) {
    case "onRequest":
      return "Price on request";
    case "from":
      return `From ${formatPrice(summary.amount)}`;
    case "single":
      return formatPrice(summary.amount);
  }
}

type NotedProduct = Pick<
  Product,
  "availability" | "leadTimeDays" | "minOrderQty"
>;

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/**
 * Short notes under a product's price, e.g. ["Made to order · ready in
 * 2 days", "Min. 25"]. Ready-to-send products with no minimum have none.
 * "Sold out" shows over the photo instead (SoldOutOverlay).
 */
export function productNotes({
  availability,
  leadTimeDays,
  minOrderQty,
}: NotedProduct): string[] {
  const notes: string[] = [];
  if (availability === "madeToOrder") {
    const note = leadTimeNote({ availability, leadTimeDays });
    if (note) notes.push(note);
  }
  if (minOrderQty > 1) notes.push(`Min. ${minOrderQty}`);
  return notes;
}

type VariantProduct = PricedProduct;
type Variant = Product["variants"][number];

/**
 * The price fields for one chosen option, shaped for <Price>: the option's
 * own price (or the product's), no "From" (except for fill-your-own, which
 * is "From" until its fillings are chosen). The "was" price stays only
 * when the option costs the product price; it belongs to that price.
 */
export function variantPricing(
  product: VariantProduct,
  variant: Variant | null,
): VariantProduct {
  if (!variant || product.priceOnRequest || product.price === null) {
    return { ...product, variants: [] };
  }
  const price = variant.price ?? product.price;
  return {
    price,
    compareAtPrice: price === product.price ? product.compareAtPrice : null,
    priceOnRequest: false,
    variants: [],
    fillings: product.fillings,
  };
}

/** An option's `?variant=` value: its label as a slug ("200 g" → "200-g"). */
export function variantParam(variant: Pick<Variant, "label">): string {
  return variant.label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * The option a `?variant=` value names (by label slug, or by ID as a
 * fallback), else the first option. Null when there are no options.
 */
export function selectVariant(
  variants: readonly Variant[],
  param: string | null | undefined,
): Variant | null {
  if (param) {
    const match =
      variants.find((v) => variantParam(v) === param) ??
      variants.find((v) => v.id === param);
    if (match) return match;
  }
  return variants[0] ?? null;
}

/**
 * The lead time line on a product page: "Made to order · ready in 3 days",
 * "Ready in 1 day", or null when there is nothing to say.
 */
export function leadTimeNote({
  availability,
  leadTimeDays,
}: Pick<Product, "availability" | "leadTimeDays">): string | null {
  if (availability === "soldOut") return null;
  if (availability === "madeToOrder") {
    return leadTimeDays
      ? `Made to order · ready in ${days(leadTimeDays)}`
      : "Made to order";
  }
  return leadTimeDays ? `Ready in ${days(leadTimeDays)}` : null;
}
