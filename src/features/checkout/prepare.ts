import { z } from "zod";
import { MAX_LINES } from "@/features/cart/bag-store";
import type { Product } from "@/lib/cms";
import { todayInKolkata } from "@/lib/dates";
import { MAX_QUANTITY } from "@/lib/quantity";
import { checkDetails, type FieldErrors } from "./details";
import { createOrderRef } from "./ref";
import { hasBlockingLines, reconcileLines, toOrderLines } from "./reconcile";
import type { BagLineInput, OrderDraft, Reconciliation } from "./types";

/*
 * The logic behind the server actions in server.ts, with the product
 * lookup and the clock passed in, so it is tested without a CMS.
 */

export type ProductLookup = (ids: readonly string[]) => Promise<Product[]>;

export type Deps = {
  findProducts: ProductLookup;
  now?: () => Date;
  createRef?: () => string;
};

/** Bag lines from the browser: untrusted, so checked before use. */
export const bagLinesSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(64),
      variantId: z.string().min(1).max(64).optional(),
      qty: z.number().int().min(1).max(MAX_QUANTITY),
      seenPrice: z.number().int().nonnegative().nullable().optional(),
    }),
  )
  .max(MAX_LINES);

export const EMPTY_BAG_MESSAGE = "Your bag is empty.";
export const UNAVAILABLE_MESSAGE =
  "Some things in your bag need a look before we can send your order.";
export const LOAD_FAILED_MESSAGE =
  "We could not load your bag just now. Please try again in a moment.";

export type ReconcileResult =
  { ok: true; reconciliation: Reconciliation } | { ok: false; message: string };

/** Price the bag against the catalogue as it is now. */
export async function reconcile(
  input: unknown,
  { findProducts, now = () => new Date() }: Deps,
): Promise<ReconcileResult> {
  const parsed = bagLinesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: LOAD_FAILED_MESSAGE };
  const lines: BagLineInput[] = parsed.data;
  const products = await findProducts(lines.map((line) => line.productId));
  return {
    ok: true,
    reconciliation: reconcileLines(lines, products, todayInKolkata(now())),
  };
}

export type PrepareResult =
  | { ok: true; draft: OrderDraft }
  | {
      ok: false;
      message: string;
      /** Field messages, for the form. */
      errors?: FieldErrors;
      /** The bag as it is now, when a line is the problem. */
      reconciliation?: Reconciliation;
    };

/**
 * Check everything again, as if for the first time, and build the order.
 * Refuses an empty bag, any line that is sold out, gone or under its
 * minimum, and a date before we can have everything ready.
 */
export async function prepare(
  linesInput: unknown,
  detailsInput: unknown,
  deps: Deps,
): Promise<PrepareResult> {
  const result = await reconcile(linesInput, deps);
  if (!result.ok) return result;
  const { reconciliation } = result;
  if (reconciliation.lines.length === 0) {
    return { ok: false, message: EMPTY_BAG_MESSAGE };
  }
  if (hasBlockingLines(reconciliation)) {
    return { ok: false, message: UNAVAILABLE_MESSAGE, reconciliation };
  }
  const check = checkDetails(detailsInput, reconciliation);
  if (!check.ok) {
    return {
      ok: false,
      message: "Please check the details below.",
      errors: check.errors,
      reconciliation,
    };
  }
  return {
    ok: true,
    draft: {
      ref: (deps.createRef ?? createOrderRef)(),
      lines: toOrderLines(reconciliation),
      subtotal: reconciliation.subtotal,
      hasPriceOnRequest: reconciliation.hasPriceOnRequest,
      details: check.details,
      earliestDate: reconciliation.earliestDate,
    },
  };
}
