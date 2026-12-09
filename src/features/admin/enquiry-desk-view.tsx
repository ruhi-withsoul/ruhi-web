import { Heading } from "@/components/ui/heading";
import {
  ENQUIRY_LIST_LIMIT,
  type EnquiryCounts,
  type EnquiryDetail as Enquiry,
  type EnquiryFilter,
  type EnquirySummary,
} from "@/lib/db";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { DeskToolbar } from "./desk-toolbar";
import { EmptyDetail } from "./desk-view";
import { EnquiryDetail } from "./enquiry-detail";
import { EnquiryList } from "./enquiry-list";
import { ENQUIRY_EMPTY_LIST, ENQUIRY_FILTER_LABELS } from "./messages";
import { DEFAULT_ENQUIRY_FILTER, ENQUIRY_FILTERS } from "./search";

export type EnquiryDeskViewProps = {
  filter: EnquiryFilter;
  q: string;
  /** The enquiry asked for (?enquiry= or a ref search), if any. */
  openRef: string | null;
  counts: EnquiryCounts | null;
  list: { enquiries: EnquirySummary[]; more: boolean } | null;
  enquiry: Enquiry | null | "failed";
};

/** How many enquiries each tab holds. */
function tabCounts(counts: EnquiryCounts): Record<EnquiryFilter, number> {
  const open = counts.new + counts.replied;
  return { ...counts, open, all: open + counts.booked + counts.closed };
}

/**
 * The enquiries desk, given its data: the list with search and tabs, and
 * the open enquiry. Laid out as the orders desk: on phones the list and
 * the open enquiry take turns; from lg they sit side by side.
 */
export function EnquiryDeskView({
  filter,
  q,
  openRef,
  counts,
  list,
  enquiry,
}: EnquiryDeskViewProps) {
  const backHref = routes.adminEnquiriesView({ status: filter, q });
  return (
    <div className="space-y-6 lining-nums">
      <div className={cn("space-y-2", openRef && "max-lg:hidden")}>
        <Heading as="h1" size="h2">
          Enquiries
        </Heading>
        <p>Weddings and large orders, from the enquiry form.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)] lg:items-start">
        <section
          aria-label="Enquiries"
          className={cn(
            "min-w-0 space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:p-1",
            openRef && "max-lg:hidden",
          )}
        >
          <DeskToolbar
            action={routes.adminEnquiries}
            filters={ENQUIRY_FILTERS}
            labels={ENQUIRY_FILTER_LABELS}
            filter={filter}
            defaultFilter={DEFAULT_ENQUIRY_FILTER}
            q={q}
            counts={counts ? tabCounts(counts) : null}
            hrefFor={routes.adminEnquiriesView}
            searchLabel="Search enquiries"
            placeholder="Ref, name, town or pincode"
            matches={list && !list.more ? list.enquiries.length : null}
            tabsLabel="Enquiry status"
          />
          {list === null ? (
            <p role="alert">
              The enquiries didn&rsquo;t load. Please refresh in a moment.
            </p>
          ) : list.enquiries.length === 0 ? (
            <p className="rounded-brand border border-dashed border-(--rule) p-6 text-center">
              {q ? `Nothing matches “${q}” here.` : ENQUIRY_EMPTY_LIST[filter]}
            </p>
          ) : (
            <>
              <EnquiryList
                enquiries={list.enquiries}
                filter={filter}
                q={q}
                selected={openRef}
              />
              {list.more && (
                <p className="text-small">
                  Showing the first {ENQUIRY_LIST_LIMIT}. Search to find others.
                </p>
              )}
            </>
          )}
        </section>

        <div className={cn("min-w-0", !openRef && "max-lg:hidden")}>
          {enquiry === null || enquiry === "failed" ? (
            <EmptyDetail
              title={openRef ? undefined : "Choose an enquiry"}
              text={
                enquiry === "failed"
                  ? "That enquiry didn’t load. Please refresh in a moment."
                  : openRef
                    ? `There is no enquiry ${openRef}.`
                    : "Pick one from the list to see the occasion, what they have in mind, and how to reply."
              }
              backHref={openRef ? backHref : null}
              backLabel="All enquiries"
            />
          ) : (
            <EnquiryDetail enquiry={enquiry} backHref={backHref} />
          )}
        </div>
      </div>
    </div>
  );
}
