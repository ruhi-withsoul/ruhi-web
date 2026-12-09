import Link from "next/link";
import { Heading } from "@/components/ui/heading";
import {
  ORDER_LIST_LIMIT,
  type OrderDetail as Order,
  type OrderFilter,
  type OrderOverview,
  type OrderSummary,
} from "@/lib/db";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { greeting } from "./greeting";
import { EMPTY_LIST, FILTER_LABELS } from "./messages";
import { OrderDetail } from "./order-detail";
import { OrderList } from "./order-list";
import { DeskToolbar } from "./desk-toolbar";
import { OverviewStrip } from "./overview-strip";
import { DEFAULT_FILTER, ORDER_FILTERS } from "./search";

/** How many orders each tab holds, from the overview counts. */
function tabCounts(
  counts: OrderOverview["counts"],
): Record<OrderFilter, number> {
  const open = counts.new + counts.confirmed;
  return {
    ...counts,
    open,
    all: open + counts.delivered + counts.cancelled,
  };
}

export type DeskViewProps = {
  adminName: string;
  now: Date;
  /** YYYY-MM-DD in India. */
  today: string;
  filter: OrderFilter;
  q: string;
  /** The order asked for (?order= or a ref search), if any. */
  openRef: string | null;
  overview: OrderOverview | null;
  list: { orders: OrderSummary[]; more: boolean } | null;
  order: Order | null | "failed";
  /** Enquiries waiting for a reply, pointed to under the greeting. */
  newEnquiries?: number;
};

/**
 * The desk, given its data: greeting and overview, the list with search
 * and tabs, and the open order. On phones the list and the open order
 * take turns; from lg they sit side by side, the list scrolling on its own.
 */
export function DeskView({
  adminName,
  now,
  today,
  filter,
  q,
  openRef,
  overview,
  list,
  order,
  newEnquiries = 0,
}: DeskViewProps) {
  const backHref = routes.adminView({ status: filter, q });

  return (
    // Lining figures: refs, prices and dates read evenly in Cormorant.
    <div className="space-y-6 lining-nums">
      <div className={cn("space-y-6", openRef && "max-lg:hidden")}>
        <div className="space-y-1">
          <Heading as="h1" size="h2">
            {greeting(now)}, {adminName}
          </Heading>
          {newEnquiries > 0 && (
            <Link
              href={routes.adminEnquiriesView({ status: "new" })}
              className="inline-flex min-h-11 items-center font-semibold text-(--heading) underline decoration-(color:--rule) underline-offset-4"
            >
              {newEnquiries} new {newEnquiries === 1 ? "enquiry" : "enquiries"}{" "}
              waiting for a reply
            </Link>
          )}
        </div>
        {overview && <OverviewStrip overview={overview} />}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)] lg:items-start">
        <section
          aria-label="Orders"
          className={cn(
            "min-w-0 space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:p-1",
            openRef && "max-lg:hidden",
          )}
        >
          <DeskToolbar
            action={routes.admin}
            filters={ORDER_FILTERS}
            labels={FILTER_LABELS}
            filter={filter}
            defaultFilter={DEFAULT_FILTER}
            q={q}
            counts={overview ? tabCounts(overview.counts) : null}
            hrefFor={routes.adminView}
            searchLabel="Search orders"
            placeholder="Ref, name, town or pincode"
            tabsLabel="Order status"
          />
          {list === null ? (
            <p role="alert">
              The orders didn&rsquo;t load. Please refresh in a moment.
            </p>
          ) : list.orders.length === 0 ? (
            <p className="rounded-brand border border-dashed border-(--rule) p-6 text-center">
              {q ? `Nothing matches “${q}” here.` : EMPTY_LIST[filter]}
            </p>
          ) : (
            <>
              <OrderList
                orders={list.orders}
                filter={filter}
                q={q}
                selected={openRef}
                today={today}
              />
              {list.more && (
                <p className="text-small">
                  Showing the first {ORDER_LIST_LIMIT}. Search to find others.
                </p>
              )}
            </>
          )}
        </section>

        <div className={cn("min-w-0", !openRef && "max-lg:hidden")}>
          {order === null || order === "failed" ? (
            <EmptyDetail
              text={
                order === "failed"
                  ? "That order didn’t load. Please refresh in a moment."
                  : openRef
                    ? `There is no order ${openRef}.`
                    : "Choose an order to see it here."
              }
              backHref={openRef ? backHref : null}
            />
          ) : (
            <OrderDetail order={order} today={today} backHref={backHref} />
          )}
        </div>
      </div>
    </div>
  );
}

/** The detail side with nothing to show, and (phones) a way back. */
export function EmptyDetail({
  text,
  backHref,
  backLabel = "All orders",
}: {
  text: string;
  backHref: string | null;
  backLabel?: string;
}) {
  return (
    <div className="space-y-4 rounded-brand border border-dashed border-(--rule) p-10 text-center">
      <p>{text}</p>
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center font-semibold text-(--heading) underline underline-offset-4 lg:hidden"
        >
          {backLabel}
        </Link>
      )}
    </div>
  );
}
