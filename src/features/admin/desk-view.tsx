import { MessagesSquare } from "lucide-react";
import Link from "next/link";
import { RoundBotanical } from "@/components/brand/round-botanical";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading, headingClassName } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { OPEN_ORDER_STATUSES, ORDER_STATUSES } from "@/lib/order-status";
import {
  ORDER_LIST_LIMIT,
  type OrderDetail as Order,
  type OrderFilter,
  type OrderOverview,
  type OrderSummary,
} from "@/lib/db";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { deskDate, greeting } from "./greeting";
import { EMPTY_LIST, FILTER_LABELS } from "./messages";
import { OrderDetail } from "./order-detail";
import { OrderList } from "./order-list";
import { DeskToolbar } from "./desk-toolbar";
import { OverviewStrip, sumOf } from "./overview-strip";
import { DEFAULT_FILTER, ORDER_FILTERS } from "./search";

/** How many orders each tab holds, from the overview counts. */
function tabCounts(
  counts: OrderOverview["counts"],
): Record<OrderFilter, number> {
  return {
    ...counts,
    open: sumOf(counts, OPEN_ORDER_STATUSES),
    all: sumOf(counts, ORDER_STATUSES),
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
        <div className="space-y-2">
          <Eyebrow>{deskDate(now)}</Eyebrow>
          <Heading as="h1" size="h2">
            {greeting(now)}, {adminName}
          </Heading>
          {newEnquiries > 0 && (
            <Link
              href={routes.adminEnquiriesView({ status: "new" })}
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-(--heading) underline decoration-(color:--rule) underline-offset-4"
            >
              <MessagesSquare aria-hidden="true" className="size-5 shrink-0" />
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
            matches={list && !list.more ? list.orders.length : null}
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
              title={openRef ? undefined : "Choose an order"}
              text={
                order === "failed"
                  ? "That order didn’t load. Please refresh in a moment."
                  : openRef
                    ? `There is no order ${openRef}.`
                    : "Pick one from the list to see what was ordered, who it is for, and what to do next. Search a ref to go straight to it."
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

/** The detail panel's height from lg, shared with DeskSkeleton. */
export const emptyDetailClassName = "lg:min-h-[28rem]";

/**
 * The detail side with nothing open (or nothing found): a soft blush panel
 * with a plant, so the wide side of the desk doesn't sit empty, and (phones)
 * a way back to the list.
 */
export function EmptyDetail({
  title,
  text,
  backHref,
  backLabel = "All orders",
}: {
  /** e.g. "Choose an order". */
  title?: string;
  text: string;
  backHref: string | null;
  backLabel?: string;
}) {
  return (
    <Section
      as="div"
      tone="blush"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-brand px-6 py-12 text-center",
        emptyDetailClassName,
      )}
    >
      <RoundBotanical index={2} className="w-28" />
      {title && <p className={headingClassName("h4")}>{title}</p>}
      <p className="max-w-sm">{text}</p>
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center font-semibold text-(--heading) underline decoration-(color:--rule) underline-offset-4 lg:hidden"
        >
          {backLabel}
        </Link>
      )}
    </Section>
  );
}
