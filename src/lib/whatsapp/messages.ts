import type { Product, ProductVariant } from "@/lib/cms";
import { absoluteUrl } from "@/lib/absolute-url";
import { formatLongDate } from "@/lib/dates";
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

// ---------------------------------------------------------------------------
// Bag orders (checkout)

/** One bag line, already priced by the server. */
export type BagMessageLine = {
  name: string;
  variantLabel: string | null;
  quantity: number;
  /** Paise, or null for price on request. */
  lineTotal: number | null;
};

export type BagOrderMessage = {
  ref: string;
  lines: readonly BagMessageLine[];
  /** Paise, over the priced lines. */
  subtotal: number;
  hasPriceOnRequest: boolean;
  customerName: string;
  /** "Kochi", "Thrissur" or the town they typed. */
  place: string;
  pincode: string;
  /** YYYY-MM-DD. */
  neededBy: string;
  /** Optional; left out when empty. */
  note: string;
};

export type BagMessageLimits = {
  /** Longest product name per line, in characters, before the ellipsis. */
  maxNameLength?: number;
  /**
   * Longest "name, option" per line. A last resort: cutting the option can
   * make similar lines look alike.
   */
  maxLabelLength?: number;
  /** Longest note, in characters, before the ellipsis. */
  maxNoteLength?: number;
  /**
   * Plain punctuation ("-", "x", ":", "...") instead of "•", "×", "—" and
   * "…": each of those takes 6 to 9 characters in a URL.
   */
  plain?: boolean;
};

const PUNCTUATION = {
  fancy: { bullet: "•", times: "×", dash: " — ", ellipsis: "…" },
  plain: { bullet: "-", times: "x", dash: ": ", ellipsis: "..." },
} as const;

/** Cut to `max` characters, counting the ellipsis, on code points. */
export function shorten(text: string, max = Infinity, ellipsis = "…"): string {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  const keep = max - Array.from(ellipsis).length;
  if (keep <= 0) return "";
  return `${chars.slice(0, keep).join("").trimEnd()}${ellipsis}`;
}

function subtotalLine(subtotal: number, hasPriceOnRequest: boolean): string {
  const amount =
    subtotal === 0 && hasPriceOnRequest
      ? "price on request"
      : hasPriceOnRequest
        ? `${formatPrice(subtotal)}, plus price on request`
        : formatPrice(subtotal);
  return `Subtotal: ${amount} (delivery to be confirmed)`;
}

/**
 * The order message for a whole bag. No product URLs (the bag can be
 * long); per-line totals, the subtotal and the customer's details:
 *
 *     Hello Ruhi, I would like to order:
 *     • Cashew Thank-you Pouch, 200 g × 2 — ₹1,300
 *     • Wedding Favour Pouch × 25 — price on request
 *
 *     Subtotal: ₹1,300, plus price on request (delivery to be confirmed)
 *     Name: Anjali Menon
 *     Delivery: Kochi, 682001
 *     Needed by: 5 Dec 2026
 *     Note: …            (only if given)
 *     Ref: RUHI-7K3M
 *
 * `limits` shorten names and the note and plain the punctuation, for when
 * the URL would be too long.
 *
 * @throws {RangeError} With no lines, or a quantity that isn't a whole number ≥ 1.
 */
export function buildBagOrderMessage(
  order: BagOrderMessage,
  {
    maxNameLength,
    maxLabelLength,
    maxNoteLength,
    plain = false,
  }: BagMessageLimits = {},
): string {
  if (order.lines.length === 0) {
    throw new RangeError("An order message needs at least one line");
  }
  const p = PUNCTUATION[plain ? "plain" : "fancy"];
  const lines = order.lines.map(
    ({ name, variantLabel, quantity, lineTotal }) => {
      assertQuantity(quantity);
      // Only the name is cut: the option tells similar lines apart.
      const short = shorten(name, maxNameLength, p.ellipsis);
      const label = shorten(
        variantLabel ? `${short}, ${variantLabel}` : short,
        maxLabelLength,
        p.ellipsis,
      );
      const price =
        lineTotal === null ? "price on request" : formatPrice(lineTotal);
      return `${p.bullet} ${label} ${p.times} ${quantity}${p.dash}${price}`;
    },
  );
  const note = shorten(order.note.trim(), maxNoteLength, p.ellipsis);
  return [
    GREETING,
    ...lines,
    "",
    subtotalLine(order.subtotal, order.hasPriceOnRequest),
    `Name: ${order.customerName}`,
    `Delivery: ${order.place}, ${order.pincode}`,
    `Needed by: ${formatLongDate(order.neededBy)}`,
    ...(note ? [`Note: ${note}`] : []),
    `Ref: ${order.ref}`,
  ].join("\n");
}

/** For sold-out products: ask when it will be back. */
export function buildProductEnquiry(product: Pick<Product, "name">): string {
  return `Hello Ruhi, I am interested in ${product.name}. Will it be available again?`;
}
