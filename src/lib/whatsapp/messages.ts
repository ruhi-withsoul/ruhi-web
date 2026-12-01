import type { Product, ProductVariant } from "@/lib/cms";
import { absoluteUrl } from "@/lib/absolute-url";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

/*
 * The text we pre-type into WhatsApp. Shared by the product page (one
 * line) and the Phase 6 cart (many). Plain text: buildWhatsAppUrl encodes
 * it. Copy follows the voice rules: plain, warm, no exclamation marks.
 */

/** What a message needs to know about a product. */
export type MessageProduct = Pick<
  Product,
  "name" | "slug" | "price" | "priceOnRequest"
>;

export type OrderLine = {
  product: MessageProduct;
  variant?: Pick<ProductVariant, "label" | "price"> | null;
  quantity: number;
};

export type OrderMessageOptions = {
  /** Add each line's total, e.g. "— ₹700". Never for price on request. */
  includePrices?: boolean;
};

const GREETING = "Hello Ruhi, I would like to order:";
/** Left blank for the customer to fill in before sending. */
const QUESTIONS = ["Needed by:", "Delivery city:"];

function assertQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError(
      `Quantity must be a whole number ≥ 1, got ${quantity}`,
    );
  }
}

/** A line's total in paise, or null when the price is on request. */
export function lineTotal({
  product,
  variant,
  quantity,
}: OrderLine): number | null {
  if (product.priceOnRequest) return null;
  const unit = variant?.price ?? product.price;
  return unit === null ? null : unit * quantity;
}

/**
 * One product in an order, as two lines:
 *
 *     • Cashew Thank-you Pouch, 200 g × 2 — ₹1,300
 *     https://ruhi.in/products/cashew-thank-you-pouch
 *
 * The price part appears only with `includePrice` and a known price.
 */
export function formatOrderLine(
  product: MessageProduct,
  variant: OrderLine["variant"],
  quantity: number,
  { includePrice = false }: { includePrice?: boolean } = {},
): string {
  assertQuantity(quantity);
  const name = variant ? `${product.name}, ${variant.label}` : product.name;
  const total = includePrice ? lineTotal({ product, variant, quantity }) : null;
  const price = total === null ? "" : ` — ${formatPrice(total)}`;
  return `• ${name} × ${quantity}${price}\n${absoluteUrl(routes.product(product.slug))}`;
}

/**
 * The full order message:
 *
 *     Hello Ruhi, I would like to order:
 *     • <name>[, <option>] × <qty>
 *     <product URL>
 *     Needed by:
 *     Delivery city:
 *
 * @throws {RangeError} With no lines, or a quantity that isn't a whole number ≥ 1.
 */
export function buildOrderMessage(
  lines: readonly OrderLine[],
  { includePrices = false }: OrderMessageOptions = {},
): string {
  if (lines.length === 0) {
    throw new RangeError("An order message needs at least one line");
  }
  return [
    GREETING,
    ...lines.map((line) =>
      formatOrderLine(line.product, line.variant, line.quantity, {
        includePrice: includePrices,
      }),
    ),
    ...QUESTIONS,
  ].join("\n");
}

/** For sold-out products: ask when it will be back. */
export function buildProductEnquiry(product: Pick<Product, "name">): string {
  return `Hello Ruhi, I am interested in ${product.name}. Will it be available again?`;
}
