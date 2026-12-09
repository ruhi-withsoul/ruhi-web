import { isOpenOrder, type OrderStatus } from "@/lib/order-status";
import { daysBetween } from "@/lib/dates";

/** "Due soon" means needed within this many days (today counts). */
export const DUE_SOON_DAYS = 3;

export type Due =
  | { kind: "overdue"; days: number }
  | { kind: "today" }
  | { kind: "soon"; days: number };

/**
 * How pressing an order is, or null when it isn't: delivered and
 * cancelled orders never are, nor open ones needed after the soon window.
 */
export function dueState(
  status: OrderStatus,
  neededBy: string,
  today: string,
): Due | null {
  if (!isOpenOrder(status)) return null;
  const days = daysBetween(today, neededBy);
  if (days < 0) return { kind: "overdue", days: -days };
  if (days === 0) return { kind: "today" };
  if (days <= DUE_SOON_DAYS) return { kind: "soon", days };
  return null;
}

/** "Overdue by 2 days", "Needed today", "Needed tomorrow", "Needed in 3 days". */
export function dueLabel(due: Due): string {
  switch (due.kind) {
    case "overdue":
      return `Overdue by ${due.days} ${due.days === 1 ? "day" : "days"}`;
    case "today":
      return "Needed today";
    case "soon":
      return due.days === 1 ? "Needed tomorrow" : `Needed in ${due.days} days`;
  }
}
