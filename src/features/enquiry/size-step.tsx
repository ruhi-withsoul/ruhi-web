"use client";

import { ChoiceGroup } from "@/components/ui/choice-group";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { headingClassName } from "@/components/ui/heading";
import {
  BUDGETS,
  PIECES,
  estimateTotal,
  formatEstimate,
} from "@/lib/enquiry-options";
import { cn } from "@/lib/utils/cn";
import { STEPS } from "./details";
import { StepHeading } from "./step-heading";
import type { EnquiryFormState } from "./use-enquiry-form";

/** Step 2: how many pieces, and the budget for one. */
export function SizeStep({ form }: { form: EnquiryFormState }) {
  const { fieldId, shown } = form;
  const { pieces, budget } = form.form;

  return (
    <div className="space-y-8">
      <StepHeading
        id={form.headingId}
        intro="Roughly is fine. Most weddings have a favour for each family or each guest."
      >
        {STEPS[1].title}
      </StepHeading>

      <ChoiceGroup
        id={fieldId("pieces")}
        name="pieces"
        legend="How many pieces?"
        options={PIECES}
        value={pieces}
        onChange={(value) => form.update("pieces", value)}
        error={shown.pieces}
      />

      <ChoiceGroup
        id={fieldId("budget")}
        name="budget"
        legend="Budget for each piece"
        options={BUDGETS}
        value={budget}
        onChange={(value) => form.update("budget", value)}
        error={shown.budget}
      />

      <Estimate pieces={pieces} budget={budget} />
    </div>
  );
}

/** The rough total, live: a blush panel that fills in once both are chosen. */
function Estimate({
  pieces,
  budget,
}: Pick<EnquiryFormState["form"], "pieces" | "budget">) {
  const estimate = pieces && budget ? estimateTotal(pieces, budget) : null;
  const text = estimate
    ? formatEstimate(estimate)
    : budget === "unsure"
      ? "We will suggest what suits"
      : null;
  return (
    <div
      data-tone="blush"
      className="rounded-brand bg-(--bg) px-5 py-4 text-(--fg) sm:px-6"
    >
      <p className={eyebrowClassName}>Roughly in all</p>
      {/* Polite: read out when the total changes, not on every keypress. */}
      <p
        aria-live="polite"
        className={cn(
          "mt-1",
          text ? headingClassName("h3", "tabular-nums") : "italic",
        )}
      >
        {text ?? "Choose both to see"}
      </p>
      <p className="mt-1 text-small">
        A guide only, before delivery. Fillings and wrapping change it; we will
        quote exactly.
      </p>
    </div>
  );
}
