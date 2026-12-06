/**
 * Domain types for what the site stores. Nothing here mentions Supabase;
 * swapping the database means a new folder beside lib/db/supabase.
 *
 * Money is integer paise, dates are YYYY-MM-DD (India), as everywhere else.
 */

/** A line as ordered: names and prices are a snapshot, ids link back. */
export type NewOrderLine = {
  productId: string;
  variantId: string | null;
  name: string;
  variantLabel: string | null;
  qty: number;
  /** Paise, or null for price on request. */
  unitPrice: number | null;
  lineTotal: number | null;
};

/** An order to save, built on the server from the reconciled bag. */
export type NewOrder = {
  /** e.g. "RUHI-7K3M"; unique across all orders. */
  ref: string;
  /** The checkout provider that took it, e.g. "whatsapp". */
  provider: string;
  customerName: string;
  town: string;
  pincode: string;
  neededBy: string;
  earliestDate: string;
  note: string;
  subtotal: number;
  hasPriceOnRequest: boolean;
  /** At least one. */
  lines: NewOrderLine[];
};

export type SaveOrderResult =
  | { status: "saved"; id: string }
  /** Another order already has this ref: make a new one and try again. */
  | { status: "duplicateRef" }
  /** Not saved, already logged. Never shown to the customer. */
  | { status: "failed" }
  /** Saving is off (DB_SOURCE=off, CI and tests). */
  | { status: "skipped" };
