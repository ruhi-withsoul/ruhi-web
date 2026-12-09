import type { Availability, Image } from "@/lib/cms";
import type { ChosenFilling, PricedFilling } from "@/lib/fillings";
import type { EnquiryDraft } from "@/features/enquiry/types";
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
  | "belowMinimum"
  /**
   * A fill-your-own line whose fillings can't be made up now: one sold out
   * or no longer offered, more than now fit, or none chosen.
   */
  | "fillingsChanged";

/** What the bag sends to the server: no names, no prices to trust. */
export type BagLineInput = {
  productId: string;
  variantId?: string;
  fillings?: ChosenFilling[];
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
  /**
   * Paise for one, or null for price on request. For a fill-your-own line,
   * the product's price and its fillings'.
   */
  unitPrice: number | null;
  /** The chosen fillings still offered, as priced now; null for other lines. */
  fillings: PricedFilling[] | null;
  /** False when the fillings chosen can't all be had now. */
  fillingsAvailable: boolean;
  availability: Availability;
  leadTimeDays: number | null;
  minOrderQty: number;
};

export type ReconciledLine = {
  key: string;
  productId: string;
  variantId?: string;
  /** As the bag sent them, so the line can be sent again. */
  fillings?: ChosenFilling[];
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
  /** What went in a fill-your-own pouch or box; null for other lines. */
  fillings: PricedFilling[] | null;
  qty: number;
  /** Paise, or null for price on request. Includes the fillings. */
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

export type CheckoutResult =
  { type: "redirect"; url: string } | { type: "error"; message: string };

export interface CheckoutProvider {
  readonly id: string;
  submit(draft: OrderDraft): Promise<CheckoutResult>;
}

/**
 * Takes a wedding or large-order enquiry. Like a CheckoutProvider, the UI
 * calls only `submit(draft)` and follows the result.
 */
export interface EnquiryProvider {
  readonly id: string;
  submit(draft: EnquiryDraft): Promise<CheckoutResult>;
}
