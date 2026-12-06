import type { OrderFilter, OrderStatus } from "@/lib/db";

/*
 * Desk copy in one place. The team's words, not the customer's: a new
 * order is "New" here and "Sent to us" in Your account.
 */

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "Confirmed",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const FILTER_LABELS: Record<OrderFilter, string> = {
  open: "Open",
  new: "New",
  confirmed: "Confirmed",
  delivered: "Delivered",
  cancelled: "Cancelled",
  all: "All",
};

/** What the history says a status change did. */
export const STATUS_EVENT_LABELS: Record<OrderStatus, string> = {
  new: "Marked as new",
  confirmed: "Confirmed",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** After a change, beside Undo. */
export const STATUS_DONE: Record<OrderStatus, string> = {
  new: "Moved back to new.",
  confirmed: "Order confirmed.",
  delivered: "Marked as delivered.",
  cancelled: "Order cancelled.",
};

export const EMPTY_LIST: Record<OrderFilter, string> = {
  open: "Nothing open. Every order is delivered or cancelled.",
  new: "No new orders waiting.",
  confirmed: "No confirmed orders waiting to go out.",
  delivered: "No delivered orders yet.",
  cancelled: "No cancelled orders.",
  all: "No orders yet.",
};

export const ACTION_PROBLEMS = {
  signedOut: "Please sign in again.",
  notAdmin: "This account can't change orders.",
  stale: "Someone changed this order a moment ago. Here is the latest.",
  failed: "That didn't save. Please try again.",
  emptyNote: "Write a note first.",
} as const;

export type ActionProblem = keyof typeof ACTION_PROBLEMS;

/** How each checkout provider is named; unknown ones show as stored. */
export const PROVIDER_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
};

/** Max length of a private note (the database checks 1000 too). */
export const NOTE_MAX = 1000;
