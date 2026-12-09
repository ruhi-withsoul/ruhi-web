import { formatPrice } from "@/lib/format";

/*
 * The choices on the wedding and large-order enquiry form, in one place:
 * the form, the WhatsApp message, the database row and its checks
 * (supabase/migrations/*_enquiries.sql) all follow these values. Adding a
 * value here needs a migration there.
 */

/**
 * Sold by ten or more at a time: wedding favours and the like. On these
 * products and their listings, the enquiry is offered.
 */
export const MADE_IN_QUANTITY = 10;

/** Pieces from which an enquiry suits better than a bag (the smallest range). */
export const ENQUIRY_FROM = 50;

/** True for a product with a minimum order of MADE_IN_QUANTITY or more. */
export function isMadeInQuantity({
  minOrderQty,
}: {
  minOrderQty: number;
}): boolean {
  return minOrderQty >= MADE_IN_QUANTITY;
}

/** A choice: its stored value and how we say it. */
export type EnquiryOption<T extends string> = {
  value: T;
  label: string;
  /** A line under the label, on card-style choices. */
  description?: string;
};

export const OCCASIONS = [
  { value: "wedding", label: "Wedding" },
  { value: "engagement", label: "Engagement" },
  { value: "baptism", label: "Baptism or naming" },
  { value: "housewarming", label: "Housewarming" },
  { value: "corporate", label: "Corporate" },
  { value: "other", label: "Something else" },
] as const satisfies readonly EnquiryOption<string>[];

export type Occasion = (typeof OCCASIONS)[number]["value"];

/** How many pieces, as ranges: few people know the exact count early on. */
export const PIECES = [
  { value: "50-100", label: "50 – 100", min: 50, max: 100 },
  { value: "100-200", label: "100 – 200", min: 100, max: 200 },
  { value: "200-350", label: "200 – 350", min: 200, max: 350 },
  { value: "350-500", label: "350 – 500", min: 350, max: 500 },
  { value: "500+", label: "500 or more", min: 500, max: null },
] as const satisfies readonly (EnquiryOption<string> & {
  min: number;
  max: number | null;
})[];

export type Pieces = (typeof PIECES)[number]["value"];

/** Budget for one piece, in paise; null ends are open. */
export const BUDGETS = [
  { value: "under-100", label: "Under ₹100", min: null, max: 100_00 },
  { value: "100-200", label: "₹100 – 200", min: 100_00, max: 200_00 },
  { value: "200-350", label: "₹200 – 350", min: 200_00, max: 350_00 },
  { value: "350-500", label: "₹350 – 500", min: 350_00, max: 500_00 },
  { value: "500+", label: "₹500 or more", min: 500_00, max: null },
  { value: "unsure", label: "Not sure yet", min: null, max: null },
] as const satisfies readonly (EnquiryOption<string> & {
  min: number | null;
  max: number | null;
})[];

export type Budget = (typeof BUDGETS)[number]["value"];

export const PACKAGING = [
  {
    value: "pouch",
    label: "Pouches",
    description: "Soft, hand-tied, easy to hand out at the door.",
  },
  {
    value: "box",
    label: "Boxes",
    description: "A keepsake that holds its shape on the journey home.",
  },
  {
    value: "unsure",
    label: "Help me choose",
    description: "Tell us about the day and we will suggest what suits.",
  },
] as const satisfies readonly EnquiryOption<string>[];

export type Packaging = (typeof PACKAGING)[number]["value"];

export const EXTRAS = [
  { value: "tags", label: "Name or monogram tags" },
  { value: "cards", label: "Thank-you cards" },
  { value: "theme", label: "Colours to match the day" },
  { value: "venue", label: "Delivery to the venue" },
] as const satisfies readonly EnquiryOption<string>[];

export type Extra = (typeof EXTRAS)[number]["value"];

/** The stored values of a list of options, for zod enums. */
export function valuesOf<T extends string>(
  options: readonly EnquiryOption<T>[],
): [T, ...T[]] {
  return options.map((option) => option.value) as [T, ...T[]];
}

/** The label for a stored value; the value itself if it isn't known. */
export function labelOf<T extends string>(
  options: readonly EnquiryOption<T>[],
  value: T,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

/**
 * A rough total in paise, from the pieces and the budget for one: low ×
 * low to high × high. Null when the budget is "not sure"; an open end
 * (under ₹100, 500 or more) is null on that side. A guide for the
 * customer, never a quote.
 */
export function estimateTotal(
  pieces: Pieces,
  budget: Budget,
): { min: number | null; max: number | null } | null {
  const count = PIECES.find((option) => option.value === pieces);
  const each = BUDGETS.find((option) => option.value === budget);
  if (!count || !each) return null;
  const min = each.min === null ? null : count.min * each.min;
  const max =
    each.max === null || count.max === null ? null : count.max * each.max;
  return min === null && max === null ? null : { min, max };
}

/** "₹20,000 – ₹70,000", "from ₹2,50,000" or "up to ₹10,000". */
export function formatEstimate({
  min,
  max,
}: {
  min: number | null;
  max: number | null;
}): string {
  if (min !== null && max !== null) {
    return `${formatPrice(min)} – ${formatPrice(max)}`;
  }
  if (min !== null) return `from ${formatPrice(min)}`;
  // estimateTotal never gives two open ends.
  return `up to ${formatPrice(max ?? 0)}`;
}
