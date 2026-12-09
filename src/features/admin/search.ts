import { ENQUIRY_REF_PATTERN, REF_PATTERN } from "@/features/checkout/ref";
import type {
  EnquiryFilter,
  EnquirySearch,
  OrderFilter,
  OrderSearch,
} from "@/lib/db";

/** The desk's tabs, in order. */
export const ORDER_FILTERS = [
  "open",
  "new",
  "confirmed",
  "delivered",
  "cancelled",
  "all",
] as const satisfies readonly OrderFilter[];

/** The tab /admin opens on: orders still to confirm or deliver. */
export const DEFAULT_FILTER: OrderFilter = "open";

/** `?status=` as a tab; anything unknown is the default. */
export function parseFilter(value: unknown): OrderFilter {
  return ORDER_FILTERS.find((filter) => filter === value) ?? DEFAULT_FILTER;
}

/**
 * A ref as people type it: any case, with or without "RUHI-", spaces
 * around. "7k3m", "ruhi 7k3m" and "RUHI-7K3M" are all "RUHI-7K3M". Null
 * if it can't be one.
 */
export function normaliseRef(value: string): string | null {
  const code = value
    .trim()
    .toUpperCase()
    .replace(/^RUHI[\s-]*/, "");
  const ref = `RUHI-${code}`;
  return REF_PATTERN.test(ref) ? ref : null;
}

/**
 * `?q=` as a search: a full ref ("RUHI-7K3M", "ruhi 7k3m") finds that
 * order exactly; anything else looks for the words in name, town,
 * pincode or ref. A bare four-letter code ("7K3M") is a word search, so
 * a name like "Anna" still matches names. Null when blank.
 */
export function parseSearch(value: unknown): OrderSearch | null {
  if (typeof value !== "string") return null;
  const text = value.trim().slice(0, 60);
  if (!text) return null;
  if (/^ruhi/i.test(text)) {
    const ref = normaliseRef(text);
    if (ref) return { ref };
  }
  return { text };
}

// ---------------------------------------------------------------------------
// Enquiries

/** The enquiries desk's tabs, in order. */
export const ENQUIRY_FILTERS = [
  "open",
  "new",
  "replied",
  "booked",
  "closed",
  "all",
] as const satisfies readonly EnquiryFilter[];

/** The tab /admin/enquiries opens on: still to reply or to book. */
export const DEFAULT_ENQUIRY_FILTER: EnquiryFilter = "open";

/** `?status=` as an enquiries tab; anything unknown is the default. */
export function parseEnquiryFilter(value: unknown): EnquiryFilter {
  return (
    ENQUIRY_FILTERS.find((filter) => filter === value) ?? DEFAULT_ENQUIRY_FILTER
  );
}

/** An enquiry ref as people type it ("enq 7k3m", "ENQ-7K3M"), or null. */
export function normaliseEnquiryRef(value: string): string | null {
  const code = value
    .trim()
    .toUpperCase()
    .replace(/^ENQ[\s-]*/, "");
  const ref = `ENQ-${code}`;
  return ENQUIRY_REF_PATTERN.test(ref) ? ref : null;
}

/**
 * `?q=` on the enquiries desk: a full ref ("ENQ-7K3M", "enq 7k3m") finds
 * that one; anything else looks for the words. Null when blank.
 */
export function parseEnquirySearch(value: unknown): EnquirySearch | null {
  if (typeof value !== "string") return null;
  const text = value.trim().slice(0, 60);
  if (!text) return null;
  if (/^enq/i.test(text)) {
    const ref = normaliseEnquiryRef(text);
    if (ref) return { ref };
  }
  return { text };
}
