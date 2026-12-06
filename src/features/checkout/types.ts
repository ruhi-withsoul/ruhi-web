import type { Availability, Image } from "@/lib/cms";
import type { OrderDetails } from "./details";

/*
 * The checkout boundary. The UI builds an OrderDraft through prepareOrder
 * (server.ts) and hands it to a CheckoutProvider; it never knows which
 * one. WhatsApp is the provider today; payments will be another.
 */

export type LineStatus =
  | "ok"
  /** The price is not what the customer last saw. Still orderable. */
  | "priceChanged"
  | "soldOut"
  /** Unpublished, deleted, or the chosen option no longer exists. */
  | "removed"
  /** The quantity is under the product's minimum order. */
  | "belowMinimum";

/** What the bag sends to the server: no names, no prices to trust. */
export type BagLineInput = {
  productId: string;
  variantId?: string;
  qty: number;
  /**
   * The unit price (paise, null = on request) the customer last saw, only
   * to tell them it changed. Never used to price anything.
   */
  seenPrice?: number | null;
};

/** Current CMS facts about a line's product and option. */
export type LineDetails = {
  name: string;
  slug: string;
  image: Image;
  variantLabel: string | null;
  /** Paise, or null for price on request. */
  unitPrice: number | null;
  availability: Availability;
  leadTimeDays: number | null;
  minOrderQty: number;
};

export type ReconciledLine = {
  key: string;
  productId: string;
  variantId?: string;
  qty: number;
  status: LineStatus;
  /** Null exactly when the status is "removed". */
  details: LineDetails | null;
  /** Paise; null for price on request and for lines that can't be ordered. */
  lineTotal: number | null;
  /** Echoed back, so the UI can say what the price was. */
  seenPrice?: number | null;
};

export type Reconciliation = {
  lines: ReconciledLine[];
  /** Paise, over the priced lines that can be ordered. */
  subtotal: number;
  /** Some orderable line has no price yet. */
  hasPriceOnRequest: boolean;
  /** Today in India, YYYY-MM-DD, as the server saw it. */
  today: string;
  /** The first date we can have everything ready, YYYY-MM-DD. */
  earliestDate: string;
};

/** A line as it goes into an order. */
export type OrderLine = {
  /** CMS ids, so a saved order links back to what was ordered. */
  productId: string;
  variantId: string | null;
  name: string;
  variantLabel: string | null;
  qty: number;
  /** Paise, or null for price on request. */
  unitPrice: number | null;
  lineTotal: number | null;
};

/** Everything a provider needs to place an order. Built only on the server. */
export type OrderDraft = {
  /** "RUHI-" and four unambiguous characters, e.g. "RUHI-7K3M". */
  ref: string;
  lines: OrderLine[];
  subtotal: number;
  hasPriceOnRequest: boolean;
  details: OrderDetails;
  earliestDate: string;
};

type CheckoutResult =
  { type: "redirect"; url: string } | { type: "error"; message: string };

export interface CheckoutProvider {
  readonly id: string;
  submit(draft: OrderDraft): Promise<CheckoutResult>;
}
