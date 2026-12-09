import { z } from "zod";
import { MAX_LINES } from "@/features/cart/bag-store";
import type { Product } from "@/lib/cms";
import type { Account, NewOrder, SaveOrderResult } from "@/lib/db";
import { todayInKolkata } from "@/lib/dates";
import { chosenFillingsSchema } from "@/lib/fillings";
import { MAX_QUANTITY } from "@/lib/quantity";
import { checkDetails, type FieldErrors, type SavedDetails } from "./details";
import { createOrderRef } from "./ref";
import { hasBlockingLines, reconcileLines, toOrderLines } from "./reconcile";
import type { BagLineInput, OrderDraft, Reconciliation } from "./types";

/*
 * The logic behind the server actions in server.ts, with the product
 * lookup and the clock passed in, so it is tested without a CMS.
 */

type ProductLookup = (ids: readonly string[]) => Promise<Product[]>;

export type Deps = {
  findProducts: ProductLookup;
  now?: () => Date;
  createRef?: () => string;
  /** Saves the order before the customer is sent on. Omitted: not saved. */
  saveOrder?: (order: NewOrder) => Promise<SaveOrderResult>;
  /** Recorded with the order: which provider will take it. */
  providerId?: string;
  /** The signed-in customer (verified), or null for a guest. Never throws. */
  getAccount?: () => Promise<Account | null>;
  /** Remember their details for next time. Best effort. */
  rememberDetails?: (
    account: Account,
    details: SavedDetails,
  ) => Promise<unknown>;
};

/** New refs to try when one is taken (1 in ~1M each), before giving up. */
const REF_ATTEMPTS = 3;

/** Bag lines from the browser: untrusted, so checked before use. */
const bagLinesSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(64),
      variantId: z.string().min(1).max(64).optional(),
      fillings: chosenFillingsSchema.optional(),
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
  const createRef = deps.createRef ?? createOrderRef;
  const draft: OrderDraft = {
    ref: createRef(),
    lines: toOrderLines(reconciliation),
    subtotal: reconciliation.subtotal,
    hasPriceOnRequest: reconciliation.hasPriceOnRequest,
    details: check.details,
    earliestDate: reconciliation.earliestDate,
  };
  const account = (await deps.getAccount?.()) ?? null;
  const saved = await record(draft, deps, createRef, account?.id ?? null);
  if (account) await remember(account, check.details, deps);
  return { ok: true, draft: saved };
}

/** Keep name, phone, town and pincode on their account. Never stops the order. */
async function remember(
  account: Account,
  { name, phone, town, pincode }: SavedDetails,
  { rememberDetails }: Deps,
): Promise<void> {
  try {
    await rememberDetails?.(account, { name, phone, town, pincode });
  } catch (error) {
    console.error("[checkout] remembering details failed", error);
  }
}

/** The draft as a row for the database. `userId` null for a guest. */
export function toNewOrder(
  draft: OrderDraft,
  provider: string,
  userId: string | null,
): NewOrder {
  return {
    ref: draft.ref,
    provider,
    userId,
    customerName: draft.details.name,
    phone: draft.details.phone,
    town: draft.details.town,
    pincode: draft.details.pincode,
    neededBy: draft.details.neededBy,
    earliestDate: draft.earliestDate,
    note: draft.details.note,
    subtotal: draft.subtotal,
    hasPriceOnRequest: draft.hasPriceOnRequest,
    lines: draft.lines,
  };
}

/**
 * Save the order, with a new ref while the one we made is taken. Saving is
 * for us, not the customer: if it fails the order still goes ahead (it
 * reaches us in WhatsApp), so this returns the draft either way, with the
 * ref that was saved.
 */
async function record(
  draft: OrderDraft,
  { saveOrder, providerId = "unknown" }: Deps,
  createRef: () => string,
  userId: string | null,
): Promise<OrderDraft> {
  if (!saveOrder) return draft;
  let current = draft;
  for (let attempt = 1; attempt <= REF_ATTEMPTS; attempt++) {
    const result = await saveOrder(toNewOrder(current, providerId, userId));
    if (result.status !== "duplicateRef") return current;
    current = { ...current, ref: createRef() };
  }
  console.error("[checkout] no free order ref; order not saved");
  return current;
}
