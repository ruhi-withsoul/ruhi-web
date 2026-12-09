import { Sparkle } from "@/components/brand/sparkle";
import { Heading } from "@/components/ui/heading";
import { formatLongDate, isIsoDate } from "@/lib/dates";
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
import { cn } from "@/lib/utils/cn";
import type { EnquiryForm, StepIndex } from "./details";

type EnquirySummaryProps = {
  form: EnquiryForm;
  /** The step in view: its parts need no "Change". */
  step: StepIndex;
  /** Steps up to this one can be opened from "Change". */
  reached: StepIndex;
  onGoTo: (step: StepIndex) => void;
  /** For the heading: two summaries never share an id. */
  id: string;
  className?: string;
};

type Row = { label: string; value: string | null; step: StepIndex };

function rowsOf(form: EnquiryForm): Row[] {
  const estimate =
    form.pieces && form.budget ? estimateTotal(form.pieces, form.budget) : null;
  const date = form.dateNotFixed
    ? "Not fixed yet"
    : isIsoDate(form.eventDate)
      ? formatLongDate(form.eventDate)
      : null;
  const extras = EXTRAS.filter((extra) => form.extras.includes(extra.value))
    .map((extra) => extra.label)
    .join(", ");
  return [
    {
      label: "Occasion",
      value: form.occasion ? labelOf(OCCASIONS, form.occasion) : null,
      step: 0,
    },
    { label: "Date", value: date, step: 0 },
    {
      label: "How many",
      value: form.pieces ? labelOf(PIECES, form.pieces) : null,
      step: 1,
    },
    {
      label: "Budget for each",
      value: form.budget ? labelOf(BUDGETS, form.budget) : null,
      step: 1,
    },
    {
      label: "Roughly in all",
      value: estimate ? formatEstimate(estimate) : null,
      step: 1,
    },
    {
      label: "Packaging",
      value: form.packaging ? labelOf(PACKAGING, form.packaging) : null,
      step: 2,
    },
    { label: "Also", value: extras || null, step: 2 },
    { label: "Colours or theme", value: form.theme.trim() || null, step: 2 },
  ];
}

/**
 * What the enquiry says so far, filling in as they go. Beside the form on
 * large screens; before the send button on the last step. Each part links
 * back to its step.
 */
export function EnquirySummary({
  form,
  step,
  reached,
  onGoTo,
  id,
  className,
}: EnquirySummaryProps) {
  const rows = rowsOf(form);
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "rounded-brand border border-(--rule) p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <Sparkle size={14} />
        <Heading as="h2" size="h4" id={id}>
          Your enquiry
        </Heading>
      </div>
      <dl className="mt-4 divide-y divide-(--rule)">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex min-h-14 items-center justify-between gap-4 py-1.5"
          >
            <dt className="shrink-0 text-small">{row.label}</dt>
            <dd className="flex min-w-0 items-center gap-3 text-right">
              <span
                className={cn(
                  "min-w-0 text-small break-words",
                  row.value ? "font-semibold text-(--fg)" : "italic",
                )}
              >
                {row.value ?? "Not yet"}
              </span>
              {row.step <= reached && row.step !== step && row.value && (
                <button
                  type="button"
                  onClick={() => onGoTo(row.step)}
                  className="min-h-11 shrink-0 text-small font-semibold underline decoration-(color:--rule) underline-offset-4"
                >
                  Change
                  <span className="sr-only"> {row.label.toLowerCase()}</span>
                </button>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-small">
        A guide only. We will reply with ideas and an exact quote.
      </p>
    </section>
  );
}
