import { EMPTY_DETAILS, type DetailsDraft } from "./details";

/*
 * Checkout state that lives for the browser session only: the form (so
 * going back to the bag keeps it) and the order just sent (for
 * /checkout/sent). sessionStorage can throw (private mode, blocked
 * storage); every access is guarded and falls back quietly.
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

function read(key: string): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Without storage the form simply starts empty next time.
  }
}

export function loadDetails(): DetailsDraft {
  const stored = read(DETAILS_KEY);
  if (typeof stored !== "object" || stored === null) return EMPTY_DETAILS;
  const draft = { ...EMPTY_DETAILS };
  for (const field of Object.keys(EMPTY_DETAILS) as (keyof DetailsDraft)[]) {
    const value = (stored as Record<string, unknown>)[field];
    if (typeof value === "string")
      (draft as Record<string, string>)[field] = value;
  }
  return draft;
}

export const saveDetails = (details: DetailsDraft) =>
  write(DETAILS_KEY, details);
export const clearDetails = () => write(DETAILS_KEY, null);

export function loadLastOrder(): LastOrder | null {
  const stored = read(LAST_ORDER_KEY);
  if (
    typeof stored === "object" &&
    stored !== null &&
    "ref" in stored &&
    "url" in stored &&
    typeof stored.ref === "string" &&
    typeof stored.url === "string" &&
    stored.url.startsWith("https://wa.me/")
  ) {
    return {
      ref: stored.ref,
      url: stored.url,
      openOnArrival: "openOnArrival" in stored && stored.openOnArrival === true,
    };
  }
  return null;
}

export const saveLastOrder = (order: LastOrder) => write(LAST_ORDER_KEY, order);
