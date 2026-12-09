/*
 * An order's statuses, in the order it moves through them. Shared by the
 * database layer, the desk, Your account and /track; the database's
 * order_status enum holds the same values (supabase/migrations).
 */

/** Cancelled can happen at any step. */
export const ORDER_STATUSES = [
  "new",
  "confirmed",
  "ready",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Still on its way to the customer: not delivered, not cancelled. */
export const OPEN_ORDER_STATUSES = [
  "new",
  "confirmed",
  "ready",
  "dispatched",
] as const satisfies readonly OrderStatus[];

/** True while an order is still on its way. */
export function isOpenOrder(status: OrderStatus): boolean {
  return (OPEN_ORDER_STATUSES as readonly OrderStatus[]).includes(status);
}
