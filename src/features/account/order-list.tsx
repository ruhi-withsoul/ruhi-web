import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { Heading } from "@/components/ui/heading";
import type { MyOrder } from "@/lib/db";
import { formatShortDate, todayInKolkata } from "@/lib/dates";
import { formatPrice } from "@/lib/format";
import { accountClassName } from "./account-layout";
import { ORDER_STATUS_LABELS } from "./messages";
import { FillingsNote } from "@/components/product/fillings-note";

/** The customer's orders, newest first: ref, status, dates, lines, total. */
export function OrderList({ orders }: { orders: MyOrder[] }) {
  return (
    <ul className={accountClassName.orderList}>
      {orders.map((order) => (
        <Card as="li" key={order.ref} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Heading as="h3" size="h4" className="tabular-nums">
              {order.ref}
            </Heading>
            <Pill>{ORDER_STATUS_LABELS[order.status]}</Pill>
          </div>
          <p className="text-small">
            Placed {formatShortDate(todayInKolkata(new Date(order.placedAt)))}
            {" · "}Needed by {formatShortDate(order.neededBy)}
          </p>
          <ul className="space-y-1">
            {order.lines.map((line, index) => (
              <li key={index} className="flex justify-between gap-4">
                <span>
                  {line.name}
                  {line.variantLabel && `, ${line.variantLabel}`} × {line.qty}
                  <FillingsNote fillings={line.fillings} />
                </span>
                <span className="shrink-0 tabular-nums">
                  {line.lineTotal === null
                    ? "Price on request"
                    : formatPrice(line.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between gap-4 border-t border-(--rule) pt-3 font-semibold">
            <span>Subtotal</span>
            <span className="tabular-nums">
              {formatPrice(order.subtotal)}
              {order.hasPriceOnRequest && " + price on request"}
            </span>
          </p>
        </Card>
      ))}
    </ul>
  );
}
