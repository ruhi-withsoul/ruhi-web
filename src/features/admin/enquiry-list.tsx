import Link from "next/link";
import type { EnquiryFilter, EnquirySummary } from "@/lib/db";
import { formatShortDate } from "@/lib/dates";
import { OCCASIONS, PIECES, labelOf } from "@/lib/enquiry-options";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { StatusBadge } from "./status-badge";

type EnquiryListProps = {
  enquiries: EnquirySummary[];
  filter: EnquiryFilter;
  q: string;
  /** The open enquiry, highlighted. */
  selected: string | null;
};

/** The enquiries in one tab, each a link that opens it beside (or over) the list. */
export function EnquiryList({
  enquiries,
  filter,
  q,
  selected,
}: EnquiryListProps) {
  return (
    <ul className="divide-y divide-(--rule)/60 overflow-hidden rounded-brand border border-(--rule)">
      {enquiries.map((enquiry) => {
        const current = enquiry.ref === selected;
        return (
          <li key={enquiry.ref}>
            <Link
              href={routes.adminEnquiriesView({
                status: filter,
                q,
                enquiry: enquiry.ref,
              })}
              aria-current={current ? "page" : undefined}
              className={cn(
                "block space-y-1 px-4 py-3 transition-colors duration-(--duration-fast) ease-brand",
                current ? "bg-blush" : "hover:bg-(--heading)/5",
              )}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-semibold text-(--heading) lining-nums tabular-nums">
                  {enquiry.ref}
                </span>
                <StatusBadge desk="enquiries" status={enquiry.status} />
              </span>
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate">
                  {enquiry.customerName} · {enquiry.town}
                </span>
                <span className="shrink-0 lining-nums tabular-nums">
                  {labelOf(PIECES, enquiry.pieces)}
                </span>
              </span>
              <span className="block text-small">
                {labelOf(OCCASIONS, enquiry.occasion)} ·{" "}
                {enquiry.eventDate
                  ? formatShortDate(enquiry.eventDate)
                  : "date not fixed"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
