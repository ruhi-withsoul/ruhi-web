import type { TrackedOrder } from "@/lib/db";
import { OPEN_ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";

/** The steps a customer sees, in order: every open status, then delivered. */
export const TRACK_STEPS = [
  ...OPEN_ORDER_STATUSES,
  "delivered",
] as const satisfies readonly OrderStatus[];

export type TrackStepStatus = (typeof TRACK_STEPS)[number];

export type TrackStep = {
  status: TrackStepStatus;
  /** done: behind it · current: where it is now · next: still to come. */
  state: "done" | "current" | "next";
  /** ISO 8601: when it last reached this step; null if never recorded (skipped, or set before history was kept). */
  at: string | null;
};

/**
 * The tracker for an order: each step done, current or next, with when it
 * was reached. A ready order handed over in person skips "dispatched",
 * which still shows as done (it's behind them), without a date. Null for
 * a cancelled order: there is no step to show.
 */
export function trackSteps(order: TrackedOrder): TrackStep[] | null {
  if (order.status === "cancelled") return null;
  const now = TRACK_STEPS.indexOf(order.status);
  // The latest time each status was reached: an order moved back and
  // forward shows when it last got there.
  const reached = new Map<OrderStatus, string>([["new", order.placedAt]]);
  for (const step of order.steps) reached.set(step.status, step.at);
  return TRACK_STEPS.map((status, index) => ({
    status,
    state: index < now ? "done" : index === now ? "current" : "next",
    at: index <= now ? (reached.get(status) ?? null) : null,
  }));
}

/** When a cancelled order was cancelled, if recorded. */
export function cancelledAt(order: TrackedOrder): string | null {
  return (
    order.steps.findLast((step) => step.status === "cancelled")?.at ?? null
  );
}
