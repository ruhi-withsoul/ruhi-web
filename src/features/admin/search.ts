import { REF_PATTERN } from "@/features/checkout/ref";
import type { OrderFilter, OrderSearch } from "@/lib/db";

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
