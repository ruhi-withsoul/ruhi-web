import Link from "next/link";
import type { OrderFilter, OrderSummary } from "@/lib/db";
import { formatShortDate } from "@/lib/dates";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { DueNote } from "./due-note";
import { dueState } from "./due";
import { StatusBadge } from "./status-badge";
import { totalLabel } from "./total";

type OrderListProps = {
  orders: OrderSummary[];
  filter: OrderFilter;
  q: string;
  /** The open order, highlighted. */
  selected: string | null;
  today: string;
};

/** The orders in one tab, each a link that opens it beside (or over) the list. */
export function OrderList({
  orders,
  filter,
  q,
  selected,
  today,
}: OrderListProps) {
  return (
    <ul className="divide-y divide-(--rule)/60 overflow-hidden rounded-brand border border-(--rule)">
      {orders.map((order) => {
        const current = order.ref === selected;
        const due = dueState(order.status, order.neededBy, today);
        return (
          <li key={order.ref}>
            <Link
              href={routes.adminView({ status: filter, q, order: order.ref })}
              aria-current={current ? "page" : undefined}
              className={cn(
                "block space-y-1 px-4 py-3 transition-colors duration-(--duration-fast) ease-brand",
                current ? "bg-blush" : "hover:bg-(--heading)/5",
              )}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-semibold text-(--heading) lining-nums tabular-nums">
                  {order.ref}
                </span>
                <StatusBadge desk="orders" status={order.status} />
              </span>
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate">
                  {order.customerName} · {order.town}
                </span>
                <span className="shrink-0 lining-nums tabular-nums">
                  {totalLabel(order.subtotal, order.hasPriceOnRequest, {
                    short: true,
                  })}
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-x-3 text-small">
                <span>Needed {formatShortDate(order.neededBy)}</span>
                {due && <DueNote due={due} />}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
