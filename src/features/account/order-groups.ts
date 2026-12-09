import type { MyOrder } from "@/lib/db";
import { isOpenOrder } from "@/lib/order-status";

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
    // Still on its way to the customer: what they come to check on.
    (isOpenOrder(order.status) ? current : past).push(order);
  }
  return { current, past };
}
