import type {
  Budget,
  Extra,
  Occasion,
  Packaging,
  Pieces,
} from "@/lib/enquiry-options";
import type { OrderStatus } from "@/lib/order-status";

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
  /** Digits with the country code, e.g. "919812345678" (lib/phone). */
  phone: string;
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
// Enquiries: weddings and other large orders

/** An enquiry to save, checked on the server. */
export type NewEnquiry = {
  /** e.g. "ENQ-7K3M"; unique across all enquiries. */
  ref: string;
  /** The handoff that took it, e.g. "whatsapp". */
  provider: string;
  occasion: Occasion;
  /** YYYY-MM-DD, or null while the date isn't fixed. */
  eventDate: string | null;
  pieces: Pieces;
  budget: Budget;
  packaging: Packaging;
  extras: Extra[];
  /** Colours or theme, as they wrote it; may be empty. */
  theme: string;
  customerName: string;
  town: string;
  pincode: string;
  note: string;
  /** The signed-in customer, from the verified session. Null for a guest. */
  userId: string | null;
};

/** Same outcomes as saving an order. */
export type SaveEnquiryResult = SaveOrderResult;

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
  /** Digits with the country code (lib/phone), or empty. */
  phone: string;
  town: string;
  pincode: string;
};

export type { OrderStatus };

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

/** When an order reached a status, for the tracker. */
export type OrderStep = { status: OrderStatus; at: string };

/**
 * An order found by its ref and phone (/track). What was ordered and how
 * far along it is; never the name, address or note.
 */
export type TrackedOrder = MyOrder & {
  /** Status changes, oldest first; the order was "new" at `placedAt`. */
  steps: OrderStep[];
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

/** What the desk's list shows. "open" is every OPEN_ORDER_STATUSES. */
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

/** A status change or a private note, on an order or an enquiry. */
export type DeskEvent<S extends string> =
  | { kind: "status"; status: S; at: string; by: string | null }
  | { kind: "note"; body: string; at: string; by: string | null };

/** A status change or a private note, newest last. */
export type OrderEvent = DeskEvent<OrderStatus>;

/** Everything about one order, for the desk's detail panel. */
export type OrderDetail = OrderSummary & {
  /** Stored digits (lib/phone); null for orders placed before tracking. */
  phone: string | null;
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

/** A search on the desk: an exact ref, or words in the name, town, pincode, phone or ref. */
export type OrderSearch = { ref: string } | { text: string };

// ---------------------------------------------------------------------------
// Enquiries desk (/admin/enquiries)

export const ENQUIRY_STATUSES = ["new", "replied", "booked", "closed"] as const;

/** new: not answered yet · replied: ideas or a quote sent · booked · closed. */
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

/** What the enquiries list shows. "open" is new + replied. */
export type EnquiryFilter = "open" | EnquiryStatus | "all";

/** A search: an exact ref, or words in the name, town, pincode or ref. */
export type EnquirySearch = OrderSearch;

/** One row in the enquiries list. */
export type EnquirySummary = {
  ref: string;
  status: EnquiryStatus;
  customerName: string;
  town: string;
  /** ISO 8601. */
  placedAt: string;
  occasion: Occasion;
  /** YYYY-MM-DD, or null while the date isn't fixed. */
  eventDate: string | null;
  pieces: Pieces;
  budget: Budget;
};

/** Everything about one enquiry, for the desk's detail panel. */
export type EnquiryDetail = EnquirySummary & {
  pincode: string;
  packaging: Packaging;
  extras: Extra[];
  theme: string;
  note: string;
  provider: string;
  /** Sent while signed in (else a guest). */
  hasAccount: boolean;
  /** Oldest first. */
  history: DeskEvent<EnquiryStatus>[];
};

/** How many enquiries have each status, for the tabs. */
export type EnquiryCounts = Record<EnquiryStatus, number>;
