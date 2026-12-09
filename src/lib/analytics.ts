import { track as sendToVercel } from "@vercel/analytics";
import { z } from "zod";
import { SLUG_PATTERN } from "@/config/patterns";
import { PIECES, valuesOf } from "@/lib/enquiry-options";

/*
 * Custom events for Vercel Web Analytics (cookieless). Every event has a
 * fixed schema of harmless properties: product slug, quantity, line
 * count and a subtotal bucket. Anything else is stripped before sending,
 * and an event whose values don't fit is dropped, so names, phone
 * numbers, pincodes and notes can never leave the browser this way.
 */

/** Subtotal ranges in rupees, so no exact order value is sent. */
const SUBTOTAL_BUCKETS = [
  "0",
  "1-499",
  "500-999",
  "1000-2499",
  "2500-4999",
  "5000+",
] as const;
type SubtotalBucket = (typeof SUBTOTAL_BUCKETS)[number];

/** Paise → its bucket. 0 when every line is price on request. */
export function subtotalBucket(paise: number): SubtotalBucket {
  const rupees = paise / 100;
  if (rupees <= 0) return "0";
  if (rupees < 500) return "1-499";
  if (rupees < 1000) return "500-999";
  if (rupees < 2500) return "1000-2499";
  if (rupees < 5000) return "2500-4999";
  return "5000+";
}

const productSlug = z.string().regex(SLUG_PATTERN).max(100);
const qty = z.number().int().min(1).max(10_000);
const lineCount = z.number().int().min(0).max(100);

/** The only events, and the only properties each may carry. */
const EVENTS = {
  add_to_bag: z.object({ productSlug, qty }),
  open_bag: z.object({ lineCount }),
  checkout_submitted: z.object({
    lineCount,
    subtotalBucket: z.enum(SUBTOTAL_BUCKETS),
  }),
  whatsapp_product_click: z.object({ productSlug, qty }),
  whatsapp_callout_click: z.object({}),
  /** A range ("200-350"), never who or where. */
  enquiry_submitted: z.object({ pieces: z.enum(valuesOf(PIECES)) }),
  /** Which way into the enquiry was taken. */
  enquiry_cta_click: z.object({
    place: z.enum(["home", "listing", "product", "bag"]),
  }),
} as const;

export type AnalyticsEvent = keyof typeof EVENTS;
export type EventProperties<E extends AnalyticsEvent> = z.infer<
  (typeof EVENTS)[E]
>;

/** Sent as snake_case, like the event names. */
const snake = (key: string) =>
  key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/**
 * The properties `track` would send for `event`, or null if it would
 * send nothing. Exported for tests.
 */
export function analyticsPayload<E extends AnalyticsEvent>(
  event: E,
  properties: unknown,
): Record<string, string | number> | null {
  const parsed = EVENTS[event].safeParse(properties ?? {});
  if (!parsed.success) return null;
  return Object.fromEntries(
    Object.entries(parsed.data as Record<string, string | number>).map(
      ([key, value]) => [snake(key), value],
    ),
  );
}

/**
 * Record a custom event. Typed per event; checked again at runtime, so a
 * caller passing a bigger object (a whole bag line, a form) sends only the
 * allowed fields. Never throws: analytics must not break a purchase.
 */
export function track<E extends AnalyticsEvent>(
  event: E,
  properties: EventProperties<E>,
): void {
  const payload = analyticsPayload(event, properties);
  if (!payload) return;
  try {
    sendToVercel(event, payload);
  } catch {
    // Blocked script, ad blocker, no window: nothing to do.
  }
}
