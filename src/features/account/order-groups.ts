import type { MyOrder, OrderStatus } from "@/lib/db";

/** Still on its way to the customer: what they come to check on. */
const IN_PROGRESS: ReadonlySet<OrderStatus> = new Set(["new", "confirmed"]);

/**
 * Splits the customer's orders into those still in progress and earlier
 * ones (delivered or cancelled), keeping each group's order.
 */
export function groupOrders(orders: readonly MyOrder[]): {
  current: MyOrder[];
  past: MyOrder[];
} {
  const current: MyOrder[] = [];
  const past: MyOrder[] = [];
  for (const order of orders) {
    (IN_PROGRESS.has(order.status) ? current : past).push(order);
  }
  return { current, past };
}
