import type { Product, ProductVariant } from "@/lib/cms";
import { absoluteUrl } from "@/lib/absolute-url";
import { formatLongDate } from "@/lib/dates";
import {
  BUDGETS,
  EXTRAS,
  OCCASIONS,
  PACKAGING,
  PIECES,
  estimateTotal,
  formatEstimate,
  labelOf,
  type Budget,
  type Extra,
  type Occasion,
  type Packaging,
  type Pieces,
} from "@/lib/enquiry-options";
import { fillingsText } from "@/lib/fillings";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

/*
 * The text we pre-type into WhatsApp. Shared by the product page (one
 * line) and the Phase 6 cart (many). Plain text: buildWhatsAppUrl encodes
 * it. Copy follows the voice rules: plain, warm, no exclamation marks.
 */

/** What a message needs to know about a product. */
type MessageProduct = Pick<
  Product,
  "name" | "slug" | "price" | "priceOnRequest"
>;

/** A filling chosen on the product page, with its price for one (paise). */
type MessageFilling = { name: string; qty: number; unitPrice: number };

export type OrderLine = {
  product: MessageProduct;
  variant?: Pick<ProductVariant, "label" | "price"> | null;
  /** A fill-your-own pouch or box: what goes in one. */
  fillings?: readonly MessageFilling[];
  quantity: number;
};

type OrderMessageOptions = {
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

/**
 * A line's total in paise, fillings included, or null when the price is
 * on request.
 */
export function lineTotal({
  product,
  variant,
  fillings = [],
  quantity,
}: OrderLine): number | null {
  if (product.priceOnRequest) return null;
  const base = variant?.price ?? product.price;
  if (base === null) return null;
  const extra = fillings.reduce((sum, f) => sum + f.unitPrice * f.qty, 0);
  return (base + extra) * quantity;
}

/** "  with 2 × Roasted cashews, Dates", or nothing without fillings. */
function fillingsLine(
  fillings: readonly { name: string; qty: number }[] | undefined,
  times: string,
  ellipsis: string,
  max = Infinity,
): string[] {
  if (!fillings?.length || max <= 0) return [];
  return [`  with ${shorten(fillingsText(fillings, times), max, ellipsis)}`];
}

/**
 * One product in an order, as two lines (three with fillings):
 *
 *     • Cashew Thank-you Pouch, 200 g × 2 — ₹1,300
 *       with 2 × Roasted cashews, Dates        (fill your own only)
 *     https://ruhi.in/products/cashew-thank-you-pouch
 *
 * The price part appears only with `includePrice` and a known price.
 */
export function formatOrderLine(
  { product, variant, fillings, quantity }: OrderLine,
  { includePrice = false }: { includePrice?: boolean } = {},
): string {
  assertQuantity(quantity);
  const name = variant ? `${product.name}, ${variant.label}` : product.name;
  const total = includePrice
    ? lineTotal({ product, variant, fillings, quantity })
    : null;
  const price = total === null ? "" : ` — ${formatPrice(total)}`;
  return [
    `• ${name} × ${quantity}${price}`,
    ...fillingsLine(fillings, "×", "…"),
    absoluteUrl(routes.product(product.slug)),
  ].join("\n");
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
      formatOrderLine(line, { includePrice: includePrices }),
    ),
    ...QUESTIONS,
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Bag orders (checkout)

/** One bag line, already priced by the server. */
type BagMessageLine = {
  name: string;
  variantLabel: string | null;
  /** What went in a fill-your-own pouch or box. Empty for other lines. */
  fillings: readonly { name: string; qty: number }[];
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
  /** The town they typed, e.g. "Kottayam". */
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
   * Longest list of fillings per line; 0 leaves fillings out. The very
   * last resort: the saved order (by its ref) still has them all.
   */
  maxFillingsLength?: number;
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
 *     • Fill-your-own Pouch × 1 — ₹360
 *       with 2 × Roasted cashews, Dates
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
    maxFillingsLength,
    plain = false,
  }: BagMessageLimits = {},
): string {
  if (order.lines.length === 0) {
    throw new RangeError("An order message needs at least one line");
  }
  const p = PUNCTUATION[plain ? "plain" : "fancy"];
  const lines = order.lines.flatMap(
    ({ name, variantLabel, fillings, quantity, lineTotal }) => {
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
      return [
        `${p.bullet} ${label} ${p.times} ${quantity}${p.dash}${price}`,
        ...fillingsLine(fillings, p.times, p.ellipsis, maxFillingsLength),
      ];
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

// ---------------------------------------------------------------------------
// Enquiries (weddings and other large orders)

export type EnquiryMessage = {
  ref: string;
  occasion: Occasion;
  /** YYYY-MM-DD, or null while the date isn't fixed. */
  eventDate: string | null;
  pieces: Pieces;
  budget: Budget;
  packaging: Packaging;
  extras: readonly Extra[];
  theme: string;
  customerName: string;
  town: string;
  pincode: string;
  note: string;
};

/**
 * The enquiry message. Lines with nothing to say are left out:
 *
 *     Hello Ruhi, I would like to ask about favours for a wedding.
 *     Date: 14 Feb 2027
 *     How many: 200 – 350
 *     Budget for each: ₹100 – 200 (about ₹20,000 – ₹70,000 in all)
 *     Packaging: Pouches
 *     Also: Name or monogram tags, Delivery to the venue
 *     Colours or theme: Ivory and gold
 *     Name: Anjali Menon
 *     Delivery: Thrissur, 680001
 *     Note: …
 *     Ref: ENQ-7K3M
 *
 * `maxNoteLength` shortens the note, for when the URL would be too long.
 */
export function buildEnquiryMessage(
  enquiry: EnquiryMessage,
  { maxNoteLength }: { maxNoteLength?: number } = {},
): string {
  const occasion =
    enquiry.occasion === "other"
      ? "a special occasion"
      : `a ${labelOf(OCCASIONS, enquiry.occasion).toLowerCase()}`;
  const estimate = estimateTotal(enquiry.pieces, enquiry.budget);
  const budget = labelOf(BUDGETS, enquiry.budget);
  const extras = EXTRAS.filter((extra) => enquiry.extras.includes(extra.value))
    .map((extra) => extra.label)
    .join(", ");
  const theme = enquiry.theme.trim();
  const note = shorten(enquiry.note.trim(), maxNoteLength);
  return [
    `Hello Ruhi, I would like to ask about favours for ${occasion}.`,
    `Date: ${enquiry.eventDate ? formatLongDate(enquiry.eventDate) : "not fixed yet"}`,
    `How many: ${labelOf(PIECES, enquiry.pieces)}`,
    `Budget for each: ${estimate ? `${budget} (about ${formatEstimate(estimate)} in all)` : budget}`,
    `Packaging: ${labelOf(PACKAGING, enquiry.packaging)}`,
    ...(extras ? [`Also: ${extras}`] : []),
    ...(theme ? [`Colours or theme: ${theme}`] : []),
    `Name: ${enquiry.customerName}`,
    `Delivery: ${enquiry.town}, ${enquiry.pincode}`,
    ...(note ? [`Note: ${note}`] : []),
    `Ref: ${enquiry.ref}`,
  ].join("\n");
}

/** For sold-out products: ask when it will be back. */
export function buildProductEnquiry(product: Pick<Product, "name">): string {
  return `Hello Ruhi, I am interested in ${product.name}. Will it be available again?`;
}
