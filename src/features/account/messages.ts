import type { OrderStatus, SignInProblem } from "@/lib/db";

/* Account copy in one place. Voice: plain, warm, no blame (brand.md). */

export const SIGN_IN_PROBLEMS: Record<SignInProblem, string> = {
  rateLimited: "Please wait a minute, then try again.",
  badCode:
    "That code is not right, or it has expired. Check the email, or ask for a new code.",
  badEmail: "Please check your email address.",
  failed: "Something went wrong on our side. Please try again in a moment.",
};

/** /auth/callback could not finish (Google cancelled, link expired). */
export const CALLBACK_PROBLEM =
  "We could not finish signing you in. Please try again.";

export const EMAIL_INVALID = "Please enter your email address.";
export const CODE_INVALID = "Please enter the code from the email.";

/** The customer's words for each status, in Your account and on /track. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Sent to us",
  confirmed: "Confirmed",
  ready: "Packed and ready",
  dispatched: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
