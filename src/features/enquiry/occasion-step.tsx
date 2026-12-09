"use client";

import { ChoiceGroup } from "@/components/ui/choice-group";
import { DatePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";
import { addDays } from "@/lib/dates";
import { OCCASIONS } from "@/lib/enquiry-options";
import { cn } from "@/lib/utils/cn";
import { MAX_DAYS_AHEAD, STEPS, isSoon } from "./details";
import { StepHeading } from "./step-heading";
import type { EnquiryFormState } from "./use-enquiry-form";

const SOON_MESSAGE =
  "That is soon for a large order. Tell us anyway, and we will see what we can do.";

/** Step 1: what the occasion is, and when. */
export function OccasionStep({
  form,
  today,
}: {
  form: EnquiryFormState;
  today: string;
}) {
  const { fieldId, shown } = form;
  const { occasion, eventDate, dateNotFixed } = form.form;
  const soon = !dateNotFixed && isSoon(eventDate, today);
  const dateId = fieldId("eventDate");

  return (
    <div className="space-y-8">
      <StepHeading
        id={form.headingId}
        intro="Every celebration is different. Start with what it is and when."
      >
        {STEPS[0].title}
      </StepHeading>

      <ChoiceGroup
        id={fieldId("occasion")}
        name="occasion"
        legend="What are you celebrating?"
        options={OCCASIONS}
        value={occasion}
        onChange={(value) => form.update("occasion", value)}
        error={shown.occasion}
      />

      <Field
        id={dateId}
        label="The date"
        error={shown.eventDate}
        after={
          <>
            <p id={`${dateId}-soon`} role="status" className="text-small">
              {soon ? SOON_MESSAGE : ""}
            </p>
            <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={dateNotFixed}
                onChange={(event) =>
                  form.update("dateNotFixed", event.target.checked)
                }
                className="size-5 accent-(--btn-bg)"
              />
              <span>The date isn’t fixed yet</span>
            </label>
          </>
        }
      >
        <div
          className={cn(
            "transition-opacity duration-(--duration-fast) ease-brand",
            dateNotFixed && "pointer-events-none opacity-50",
          )}
          // Out of the way while the date isn't fixed.
          inert={dateNotFixed}
        >
          <DatePicker
            id={dateId}
            labelId={`${dateId}-label`}
            value={eventDate}
            min={addDays(today, 1)}
            max={addDays(today, MAX_DAYS_AHEAD)}
            onChange={(date) => form.update("eventDate", date)}
            invalid={form.invalid("eventDate")}
            describedBy={form.describe("eventDate", {
              also: [soon && `${dateId}-soon`],
            })}
            className="max-w-64"
          />
        </div>
      </Field>
    </div>
  );
}
