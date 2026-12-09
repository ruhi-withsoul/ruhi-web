import { Card } from "@/components/ui/card";
import { Eyebrow, eyebrowClassName } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Pill } from "@/components/ui/pill";
import type { MyOrder } from "@/lib/db";
import { formatShortDate, todayInKolkata } from "@/lib/dates";
import { formatPrice } from "@/lib/format";
import { FillingsNote } from "@/components/product/fillings-note";
import { accountLayoutClassName } from "./account-layout";
import { ORDER_STATUS_LABELS } from "./messages";
import { groupOrders } from "./order-groups";

/**
 * The customer's orders, newest first: those in progress, then earlier
 * ones. Each card has its ref, status, dates, lines and total.
 */
export function OrderList({ orders }: { orders: MyOrder[] }) {
  const { current, past } = groupOrders(orders);
  return (
    // Lining figures: refs, prices and dates read evenly in Cormorant.
    <div className="space-y-10 lining-nums">
      <OrderGroup label="In progress" orders={current} />
      <OrderGroup label="Earlier orders" orders={past} />
    </div>
  );
}

function OrderGroup({ label, orders }: { label: string; orders: MyOrder[] }) {
  if (orders.length === 0) return null;
  return (
    <div className="space-y-4">
      <Eyebrow as="h3">{label}</Eyebrow>
      <ul className={accountLayoutClassName.orderGrid}>
        {orders.map((order) => (
          <OrderCard key={order.ref} order={order} />
        ))}
      </ul>
    </div>
  );
}

export function OrderCard({ order }: { order: MyOrder }) {
  return (
    <Card as="li" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading as="h4" className="tabular-nums">
          {order.ref}
        </Heading>
        <Pill>{ORDER_STATUS_LABELS[order.status]}</Pill>
      </div>
      <dl className="grid grid-cols-2 gap-4 text-small">
        <div>
          <dt className={eyebrowClassName}>Placed</dt>
          <dd>{formatShortDate(todayInKolkata(new Date(order.placedAt)))}</dd>
        </div>
        <div>
          <dt className={eyebrowClassName}>Needed by</dt>
          <dd>{formatShortDate(order.neededBy)}</dd>
        </div>
      </dl>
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
      {/* mt-auto: totals line up across a row of cards of unequal length. */}
      <p className="mt-auto flex justify-between gap-4 border-t border-(--rule) pt-3 font-semibold">
        <span>Subtotal</span>
        <span className="tabular-nums">
          {formatPrice(order.subtotal)}
          {order.hasPriceOnRequest && " + price on request"}
        </span>
      </p>
    </Card>
  );
}
