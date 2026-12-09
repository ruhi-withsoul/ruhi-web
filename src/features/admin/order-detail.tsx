import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import type { OrderDetail as Order } from "@/lib/db";
import { formatShortDate, formatShortDateTime } from "@/lib/dates";
import { formatPrice } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { CopyRefButton } from "./copy-ref-button";
import { DeskFact as Fact } from "./desk-fact";
import { DueNote } from "./due-note";
import { dueState } from "./due";
import { PROVIDER_LABELS, STATUS_EVENT_LABELS } from "./messages";
import { NoteForm } from "./note-form";
import { DeskHistory } from "./desk-history";
import { StatusActions } from "./status-actions";
import { StatusBadge } from "./status-badge";
import { totalLabel } from "./total";
import { FillingsNote } from "@/components/product/fillings-note";

/**
 * One order in full: what to do next, what was ordered, who for, when,
 * and its history with private notes. `backHref` returns to the list
 * (shown on phones, where the list is hidden).
 */
export function OrderDetail({
  order,
  today,
  backHref,
}: {
  order: Order;
  today: string;
  backHref: string;
}) {
  const due = dueState(order.status, order.neededBy, today);
  return (
    <article aria-labelledby="order-heading" className="space-y-6">
      <Link
        href={backHref}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-brand px-2 font-semibold text-(--heading) lg:hidden"
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
        All orders
      </Link>

      <header className="space-y-2">
        <Eyebrow>
          Placed {formatShortDateTime(new Date(order.placedAt))}
        </Eyebrow>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <Heading
            as="h2"
            id="order-heading"
            className="tracking-wide lining-nums tabular-nums"
          >
            {order.ref}
          </Heading>
          <CopyRefButton value={order.ref} />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusBadge desk="orders" status={order.status} />
          {due && <DueNote due={due} />}
        </div>
      </header>

      <Card
        as="section"
        aria-label="Next step"
        className="space-y-3 p-4 sm:p-6"
      >
        {order.status === "new" && (
          <p className="text-small">
            Saved at checkout. If it isn&rsquo;t in your WhatsApp, the customer
            may not have pressed send.
          </p>
        )}
        <StatusActions
          key={order.ref}
          desk="orders"
          refId={order.ref}
          status={order.status}
        />
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <Card
          as="section"
          aria-labelledby="items-heading"
          className="space-y-4 p-4 sm:p-6"
        >
          <Heading as="h3" size="h4" id="items-heading">
            {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </Heading>
          <ul className="space-y-3">
            {order.lines.map((line, index) => (
              <li key={index} className="flex justify-between gap-4">
                <span className="min-w-0">
                  <span className="block">
                    {line.name}
                    {line.variantLabel && `, ${line.variantLabel}`}
                  </span>
                  <FillingsNote fillings={line.fillings} />
                  <span className="block text-small lining-nums tabular-nums">
                    {line.qty} ×{" "}
                    {line.unitPrice === null
                      ? "price on request"
                      : formatPrice(line.unitPrice)}
                  </span>
                </span>
                <span className="shrink-0 lining-nums tabular-nums">
                  {line.lineTotal === null
                    ? "On request"
                    : formatPrice(line.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between gap-4 border-t border-(--rule) pt-3 font-semibold">
            <span>Subtotal</span>
            <span className="text-right lining-nums tabular-nums">
              {totalLabel(order.subtotal, order.hasPriceOnRequest)}
            </span>
          </p>
          {order.note && (
            <div className="space-y-1">
              <Eyebrow as="h3">Their note</Eyebrow>
              <p className="rounded-brand bg-blush px-4 py-2 whitespace-pre-line">
                {order.note}
              </p>
            </div>
          )}
        </Card>

        <div className="grid content-start gap-6 sm:grid-cols-2 xl:grid-cols-1">
          <Card
            as="section"
            aria-labelledby="customer-heading"
            className="space-y-3 p-4 sm:p-6"
          >
            <Eyebrow as="h3" id="customer-heading">
              Customer
            </Eyebrow>
            <dl className="space-y-2">
              <Fact term="Name">{order.customerName}</Fact>
              {order.phone && (
                <Fact term="Phone">
                  {/* -my: a 44px tap target that keeps the row's height. */}
                  <a
                    href={`tel:+${order.phone}`}
                    className="-my-3 inline-flex min-h-11 items-center font-semibold text-(--heading) lining-nums tabular-nums underline decoration-(color:--rule) underline-offset-4"
                  >
                    {formatPhone(order.phone)}
                  </a>
                </Fact>
              )}
              <Fact term="Delivers to">
                {order.town},{" "}
                <span className="lining-nums tabular-nums">
                  {order.pincode}
                </span>
              </Fact>
              <Fact term="Account">
                {order.hasAccount ? "Signed in" : "Guest"}
              </Fact>
              <Fact term="Sent by">
                {PROVIDER_LABELS[order.provider] ?? order.provider}
              </Fact>
            </dl>
          </Card>
          <Card
            as="section"
            aria-labelledby="dates-heading"
            className="space-y-3 p-4 sm:p-6"
          >
            <Eyebrow as="h3" id="dates-heading">
              Dates
            </Eyebrow>
            <dl className="space-y-2">
              <Fact term="Needed by" strong={Boolean(due)}>
                {formatShortDate(order.neededBy)}
              </Fact>
              <Fact term="Earliest ready">
                {formatShortDate(order.earliestDate)}
              </Fact>
            </dl>
          </Card>
        </div>
      </div>

      <section aria-labelledby="history-heading" className="space-y-6">
        <Heading as="h3" size="h4" id="history-heading">
          History and notes
        </Heading>
        <NoteForm key={order.ref} desk="orders" refId={order.ref} />
        <DeskHistory
          history={order.history}
          labels={STATUS_EVENT_LABELS}
          placedAt={order.placedAt}
          hasAccount={order.hasAccount}
        />
      </section>
    </article>
  );
}
