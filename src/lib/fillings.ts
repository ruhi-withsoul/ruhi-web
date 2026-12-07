import { z } from "zod";
import type { FillingMenu } from "@/lib/cms";

/*
 * Fill your own: the rules for a pouch or box whose fillings the customer
 * chooses. Pure and shared, so the picker's running price and the
 * server's price come from the same sums; only the server's is trusted.
 */

/** One filling as chosen: which, and how many of it. */
export type ChosenFilling = { id: string; qty: number };

/** A chosen filling as priced now. */
export type PricedFilling = {
  id: string;
  name: string;
  qty: number;
  /** Paise for one. */
  unitPrice: number;
};

/** Most fillings in one line; the CMS's “Most fillings” goes up to this. */
export const MAX_FILLINGS = 30;

/** Chosen fillings from a browser: untrusted, so checked before use. */
export const chosenFillingsSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(64),
      qty: z.number().int().min(1).max(MAX_FILLINGS),
    }),
  )
  .min(1)
  .max(MAX_FILLINGS);

/** How many fillings, a filling chosen twice counting twice. */
export function fillingCount(chosen: readonly ChosenFilling[]): number {
  return chosen.reduce((sum, filling) => sum + filling.qty, 0);
}

/**
 * The same choice in one shape: one entry per filling (repeats added up),
 * none with a quantity under 1, in the order first chosen.
 */
export function mergeFillings(
  chosen: readonly ChosenFilling[],
): ChosenFilling[] {
  const byId = new Map<string, number>();
  for (const { id, qty } of chosen) {
    if (qty >= 1) byId.set(id, (byId.get(id) ?? 0) + qty);
  }
  return [...byId].map(([id, qty]) => ({ id, qty }));
}

/**
 * A choice as a short stable string: the same fillings in any order give
 * the same key, so two identical pouches share a bag line.
 */
export function fillingsKey(chosen: readonly ChosenFilling[]): string {
  return mergeFillings(chosen)
    .toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map(({ id, qty }) => `${id}*${qty}`)
    .join(",");
}

export type FillingsCheck = {
  /** The chosen fillings still offered, in the menu's order. */
  fillings: PricedFilling[];
  /** Paise for one pouch or box's fillings. */
  total: number;
  /**
   * False when the choice can't be made up now: nothing chosen, more than
   * fit, or a filling sold out or no longer offered.
   */
  ok: boolean;
};

/** A choice against the menu as it is now. */
export function priceFillings(
  menu: FillingMenu,
  chosen: readonly ChosenFilling[],
): FillingsCheck {
  const merged = mergeFillings(chosen);
  const qtyById = new Map(merged.map(({ id, qty }) => [id, qty]));
  const fillings: PricedFilling[] = [];
  let total = 0;
  let ok = merged.length > 0 && fillingCount(merged) <= menu.max;
  for (const option of menu.options) {
    const qty = qtyById.get(option.id);
    if (qty === undefined) continue;
    qtyById.delete(option.id);
    if (option.soldOut) ok = false;
    fillings.push({
      id: option.id,
      name: option.name,
      qty,
      unitPrice: option.price,
    });
    total += option.price * qty;
  }
  // Anything left was chosen but is no longer offered.
  if (qtyById.size > 0) ok = false;
  return { fillings, total, ok };
}

/** The cheapest filling that can be chosen now, in paise; null if none can. */
export function cheapestFilling(menu: FillingMenu): number | null {
  const prices = menu.options.filter((f) => !f.soldOut).map((f) => f.price);
  return prices.length > 0 ? Math.min(...prices) : null;
}

/**
 * Fillings as one line of text: "2 × Roasted cashews, Dates". A quantity
 * shows only above 1. `times` is "×", or "x" where plain text is needed.
 */
export function fillingsText(
  fillings: readonly { name: string; qty: number }[],
  times = "×",
): string {
  return fillings
    .map(({ name, qty }) => (qty > 1 ? `${qty} ${times} ${name}` : name))
    .join(", ");
}
