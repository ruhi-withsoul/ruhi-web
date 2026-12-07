/**
 * Domain types for what the site stores. Nothing here mentions Supabase;
 * swapping the database means a new folder beside lib/db/supabase.
 *
 * Money is integer paise, dates are YYYY-MM-DD (India), as everywhere else.
 */

/** A filling in a fill-your-own line, as ordered. */
export type NewOrderFilling = {
  /** CMS id, to link back. */
  id: string;
  name: string;
  qty: number;
  /** Paise for one. */
  unitPrice: number;
};

/** A filling as shown on an order: what went in, and how many. */
export type OrderFilling = { name: string; qty: number };

/** A line as ordered: names and prices are a snapshot, ids link back. */
export type NewOrderLine = {
  productId: string;
  variantId: string | null;
  name: string;
  variantLabel: string | null;
  /** What went in a fill-your-own pouch or box; null for other lines. */
  fillings: NewOrderFilling[] | null;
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
    /** Empty unless it was filled as they chose. */
    fillings: OrderFilling[];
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

// ---------------------------------------------------------------------------
// Orders desk (/admin)

export const ADMIN_ROLES = ["owner", "staff"] as const;

/** Owners also invite and remove staff; staff work the orders desk. */
export type AdminRole = (typeof ADMIN_ROLES)[number];

/** Someone on the Ruhi team, as the database's admins table says. */
export type Admin = {
  id: string;
  /** As shown in an order's history, e.g. "Nithin". */
  name: string;
  role: AdminRole;
};

/** One person on the team page. */
export type TeamMember = Admin & {
  email: string;
  /** ISO 8601: when they joined. */
  addedAt: string;
};

/** An email invited to the team that hasn't signed in yet. */
export type TeamInvite = {
  email: string;
  name: string;
  /** ISO 8601. */
  invitedAt: string;
};

export type Team = { members: TeamMember[]; invites: TeamInvite[] };

export type InviteResult =
  /** They had signed in before and are on the team now. */
  | "added"
  /** They join when they first sign in with that email. */
  | "invited"
  /** That email is on the team already. */
  | "already"
  /** Only an owner can invite. */
  | "denied"
  | "failed";

/** What the desk's list shows. "open" is new + confirmed. */
export type OrderFilter = "open" | OrderStatus | "all";

/** One row in the desk's list. */
export type OrderSummary = {
  ref: string;
  status: OrderStatus;
  customerName: string;
  town: string;
  /** ISO 8601. */
  placedAt: string;
  /** YYYY-MM-DD. */
  neededBy: string;
  /** Paise. */
  subtotal: number;
  hasPriceOnRequest: boolean;
  /** Items across all lines. */
  itemCount: number;
};

/** A status change or a private note, newest last. */
export type OrderEvent =
  | { kind: "status"; status: OrderStatus; at: string; by: string | null }
  | { kind: "note"; body: string; at: string; by: string | null };

/** Everything about one order, for the desk's detail panel. */
export type OrderDetail = OrderSummary & {
  pincode: string;
  /** YYYY-MM-DD: the first date we could have it ready, when ordered. */
  earliestDate: string;
  /** The customer's note at checkout; may be empty. */
  note: string;
  provider: string;
  /** Placed while signed in (else a guest). */
  hasAccount: boolean;
  lines: {
    name: string;
    variantLabel: string | null;
    /** Empty unless it was filled as they chose. */
    fillings: OrderFilling[];
    qty: number;
    /** Paise, or null for price on request. */
    unitPrice: number | null;
    lineTotal: number | null;
  }[];
  history: OrderEvent[];
};

/** The overview strip and the tab counts. */
export type OrderOverview = {
  counts: Record<OrderStatus, number>;
  /** Open and past their needed-by date. */
  overdue: number;
  /** Open and needed within the "soon" window (today included). */
  dueSoon: number;
  /** Paise: subtotals of open orders (price-on-request lines not included). */
  openValue: number;
  deliveredThisMonth: number;
};

export type StatusChangeResult =
  | { status: "changed" }
  /** Someone else changed it first: reload and look again. */
  | { status: "stale" }
  | { status: "failed" };

/** A search on the desk: an exact ref, or words in the name, town, pincode or ref. */
export type OrderSearch = { ref: string } | { text: string };
