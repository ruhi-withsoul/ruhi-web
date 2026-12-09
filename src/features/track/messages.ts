import type { TrackStepStatus } from "./steps";

/* /track copy in one place. Voice: plain, warm, no blame (brand.md). */

/** Under the step an order is at now: what it means, and what comes next. */
export const STEP_NOTES: Record<TrackStepStatus, string> = {
  new: "We have your order. We will reply on WhatsApp to confirm the price, delivery and timeline.",
  confirmed: "Confirmed. We are making it up for you, by hand.",
  ready: "Packed and ready. It goes out to you soon.",
  dispatched: "On its way to you.",
  delivered: "Delivered. Thank you for ordering with us.",
};

export const TRACK_PROBLEMS = {
  notFound:
    "We could not find an order with that reference and number. Check both against your WhatsApp message to us, or ask us there.",
  failed: "We could not look just now. Please try again in a moment.",
} as const;

/** For an order placed before phones were asked for, or any other doubt. */
export const TRACK_HELP =
  "Can't find your reference, or ordered before we asked for a mobile number? Message us on WhatsApp and we will tell you how it is going.";
