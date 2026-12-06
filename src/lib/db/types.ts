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
  /** The signed-in customer's account, from the verified session. Null for a guest. */
  userId: string | null;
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

// ---------------------------------------------------------------------------
// Accounts

/** The signed-in customer, as the verified session says. */
export type Account = {
  id: string;
  /** Null for a sign-in method without an email (none today). */
  email: string | null;
};

/** Details remembered for checkout. Empty strings until first filled in. */
export type Profile = {
  name: string;
  town: string;
  pincode: string;
};

export const ORDER_STATUSES = [
  "new",
  "confirmed",
  "cancelled",
  "delivered",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** One of the signed-in customer's orders, for "Your orders". */
export type MyOrder = {
  ref: string;
  status: OrderStatus;
  /** ISO 8601. */
  placedAt: string;
  /** YYYY-MM-DD. */
  neededBy: string;
  /** Paise. */
  subtotal: number;
  hasPriceOnRequest: boolean;
  lines: {
    name: string;
    variantLabel: string | null;
    qty: number;
    /** Paise, or null for price on request. */
    lineTotal: number | null;
  }[];
};

/** Why a sign-in step failed, for the UI to put into words. */
export type SignInProblem =
  /** Too many codes or tries: wait a minute. */
  | "rateLimited"
  /** The code is wrong or has expired. */
  | "badCode"
  | "badEmail"
  /** Anything else: try again. */
  | "failed";

export type SignInResult = { ok: true } | { ok: false; problem: SignInProblem };
