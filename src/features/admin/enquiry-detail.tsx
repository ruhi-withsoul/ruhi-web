import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import type { EnquiryDetail as Enquiry } from "@/lib/db";
import { formatLongDate, formatShortDateTime } from "@/lib/dates";
import {
  BUDGETS,
  EXTRAS,
  OCCASIONS,
  PACKAGING,
  PIECES,
  estimateTotal,
  formatEstimate,
  labelOf,
} from "@/lib/enquiry-options";
import { CopyRefButton } from "./copy-ref-button";
import { DeskFact as Fact } from "./desk-fact";
import { DeskHistory } from "./desk-history";
import { ENQUIRY_EVENT_LABELS, PROVIDER_LABELS } from "./messages";
import { NoteForm } from "./note-form";
import { StatusActions } from "./status-actions";
import { StatusBadge } from "./status-badge";

/**
 * One enquiry in full: what to do next, what they asked for, who they are,
 * and its history with private notes. `backHref` returns to the list
 * (shown on phones, where the list is hidden).
 */
export function EnquiryDetail({
  enquiry,
  backHref,
}: {
  enquiry: Enquiry;
  backHref: string;
}) {
  const estimate = estimateTotal(enquiry.pieces, enquiry.budget);
  const extras = EXTRAS.filter((extra) => enquiry.extras.includes(extra.value))
    .map((extra) => extra.label)
    .join(", ");
  return (
    <article aria-labelledby="enquiry-heading" className="space-y-6">
      <Link
        href={backHref}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-brand px-2 font-semibold text-(--heading) lg:hidden"
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
        All enquiries
      </Link>

      <header className="space-y-2">
        <Eyebrow>
          Sent {formatShortDateTime(new Date(enquiry.placedAt))}
        </Eyebrow>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <Heading
            as="h2"
            id="enquiry-heading"
            className="tracking-wide lining-nums tabular-nums"
          >
            {enquiry.ref}
          </Heading>
          <CopyRefButton value={enquiry.ref} />
        </div>
        <StatusBadge desk="enquiries" status={enquiry.status} />
      </header>

      <Card
        as="section"
        aria-label="Next step"
        className="space-y-3 p-4 sm:p-6"
      >
        {enquiry.status === "new" && (
          <p className="text-small">
            Saved when they sent it. If it isn&rsquo;t in your WhatsApp, they
            may not have pressed send.
          </p>
        )}
        <StatusActions
          key={enquiry.ref}
          desk="enquiries"
          refId={enquiry.ref}
          status={enquiry.status}
        />
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <Card
          as="section"
          aria-labelledby="asked-heading"
          className="space-y-4 p-4 sm:p-6"
        >
          <Heading as="h3" size="h4" id="asked-heading">
            {labelOf(OCCASIONS, enquiry.occasion)},{" "}
            {labelOf(PIECES, enquiry.pieces).toLowerCase()} pieces
          </Heading>
          <dl className="space-y-2">
            <Fact term="Date">
              {enquiry.eventDate
                ? formatLongDate(enquiry.eventDate)
                : "Not fixed yet"}
            </Fact>
            <Fact term="Budget for each">
              {labelOf(BUDGETS, enquiry.budget)}
            </Fact>
            <Fact term="Roughly in all">
              <span className="lining-nums tabular-nums">
                {estimate ? formatEstimate(estimate) : "To suggest"}
              </span>
            </Fact>
            <Fact term="Packaging">
              {labelOf(PACKAGING, enquiry.packaging)}
            </Fact>
            {extras && <Fact term="Also">{extras}</Fact>}
            {enquiry.theme && (
              <Fact term="Colours or theme">{enquiry.theme}</Fact>
            )}
          </dl>
          {enquiry.note && (
            <div className="space-y-1">
              <Eyebrow as="h3">Their note</Eyebrow>
              <p className="rounded-brand bg-blush px-4 py-2 whitespace-pre-line">
                {enquiry.note}
              </p>
            </div>
          )}
        </Card>

        <Card
          as="section"
          aria-labelledby="enquirer-heading"
          className="content-start space-y-3 p-4 sm:p-6"
        >
          <Eyebrow as="h3" id="enquirer-heading">
            Customer
          </Eyebrow>
          <dl className="space-y-2">
            <Fact term="Name">{enquiry.customerName}</Fact>
            <Fact term="Delivers to">
              {enquiry.town},{" "}
              <span className="lining-nums tabular-nums">
                {enquiry.pincode}
              </span>
            </Fact>
            <Fact term="Account">
              {enquiry.hasAccount ? "Signed in" : "Guest"}
            </Fact>
            <Fact term="Sent by">
              {PROVIDER_LABELS[enquiry.provider] ?? enquiry.provider}
            </Fact>
          </dl>
        </Card>
      </div>

      <section aria-labelledby="enquiry-history-heading" className="space-y-6">
        <Heading as="h3" size="h4" id="enquiry-history-heading">
          History and notes
        </Heading>
        <NoteForm
          key={enquiry.ref}
          desk="enquiries"
          refId={enquiry.ref}
          placeholder="Only the team sees this, e.g. sent three samples"
        />
        <DeskHistory
          history={enquiry.history}
          labels={ENQUIRY_EVENT_LABELS}
          placedAt={enquiry.placedAt}
          hasAccount={enquiry.hasAccount}
          placedLabel="Sent"
        />
      </section>
    </article>
  );
}
