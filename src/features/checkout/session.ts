import { z } from "zod";
import { readStored, writeStored, removeStored } from "@/lib/utils/storage";
import { EMPTY_DETAILS, type DetailsDraft } from "./details";

/*
 * Checkout state that lives for the browser session only: the form (so
 * going back to the bag keeps it) and the order just sent (for
 * /checkout/sent).
 */

const DETAILS_KEY = "ruhi-checkout-details";
const LAST_ORDER_KEY = "ruhi-last-order";

export type LastOrder = {
  ref: string;
  /** The wa.me link, to open again. */
  url: string;
  /** Open WhatsApp as soon as /checkout/sent loads (phones: same tab). */
  openOnArrival: boolean;
};

// Each field falls back on its own, so one bad value keeps the rest.
const text = (field: keyof DetailsDraft) =>
  z.string().catch(EMPTY_DETAILS[field]);

const detailsSchema: z.ZodType<DetailsDraft> = z.object({
  name: text("name"),
  // Missing from a session that began before phones were asked for.
  phone: text("phone"),
  town: text("town"),
  pincode: text("pincode"),
  neededBy: text("neededBy"),
  note: text("note"),
});

const lastOrderSchema: z.ZodType<LastOrder> = z.object({
  ref: z.string(),
  url: z.string().startsWith("https://wa.me/"),
  openOnArrival: z.boolean().catch(false),
});

export const loadDetails = (): DetailsDraft =>
  readStored("session", DETAILS_KEY, detailsSchema, EMPTY_DETAILS);

export const saveDetails = (details: DetailsDraft) =>
  writeStored("session", DETAILS_KEY, details);

export const clearDetails = () => removeStored("session", DETAILS_KEY);

export const loadLastOrder = (): LastOrder | null =>
  readStored("session", LAST_ORDER_KEY, lastOrderSchema, null);

export const saveLastOrder = (order: LastOrder) =>
  writeStored("session", LAST_ORDER_KEY, order);
