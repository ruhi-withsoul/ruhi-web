"use client";

import type { ChangeEvent } from "react";
import { Field, inputClassName } from "@/components/ui/field";
import {
  NAME_MAX,
  TOWN_MAX,
  isOutsideKerala,
} from "@/features/checkout/details";
import { cn } from "@/lib/utils/cn";
import { NOTE_MAX, STEPS } from "./details";
import { StepHeading } from "./step-heading";
import type { EnquiryFormState } from "./use-enquiry-form";

const OUTSIDE_KERALA_MESSAGE =
  "We deliver within Kerala for now. Tell us where, and we will see what we can do.";

/** Step 4: who is asking and where it goes, and anything else. */
export function YouStep({ form }: { form: EnquiryFormState }) {
  const { fieldId, shown } = form;
  const { pincode, note } = form.form;
  const outside = isOutsideKerala(pincode);
  const noteLeft = NOTE_MAX - note.length;
  const text = (
    field: "name" | "town" | "pincode" | "note",
    clean: (value: string) => string = (value) => value,
  ) => ({
    id: fieldId(field),
    name: field,
    value: form.form[field],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      form.update(field, clean(event.target.value)),
    "aria-invalid": form.invalid(field),
  });

  return (
    <div className="space-y-8">
      <StepHeading
        id={form.headingId}
        intro="So we know who to reply to, and where the favours are going."
      >
        {STEPS[3].title}
      </StepHeading>

      <Field id={fieldId("name")} label="Your name" error={shown.name}>
        <input
          {...text("name")}
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX}
          required
          aria-describedby={form.describe("name")}
          className={inputClassName}
        />
      </Field>

      <div className="space-y-2">
        <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_12rem] sm:gap-6">
          <Field id={fieldId("town")} label="Town or city" error={shown.town}>
            <input
              {...text("town")}
              type="text"
              autoComplete="address-level2"
              maxLength={TOWN_MAX}
              required
              aria-describedby={form.describe("town")}
              className={inputClassName}
            />
          </Field>
          <Field id={fieldId("pincode")} label="Pincode" error={shown.pincode}>
            <input
              {...text("pincode", (value) =>
                value.replace(/\D/g, "").slice(0, 6),
              )}
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              pattern="[0-9]{6}"
              required
              aria-describedby={form.describe("pincode", {
                also: [outside && `${fieldId("pincode")}-note`],
              })}
              className={cn(inputClassName, "tabular-nums")}
            />
          </Field>
        </div>
        <p
          id={`${fieldId("pincode")}-note`}
          role="status"
          className="text-small"
        >
          {outside ? OUTSIDE_KERALA_MESSAGE : ""}
        </p>
      </div>

      <Field
        id={fieldId("note")}
        label="Anything else? (optional)"
        hint="What goes inside, a favourite sweet, the venue, a deadline for the cards."
        error={shown.note}
        after={
          <p
            id={`${fieldId("note")}-count`}
            className="text-right text-small tabular-nums"
            aria-live={noteLeft <= 20 ? "polite" : "off"}
          >
            {note.length} / {NOTE_MAX}
          </p>
        }
      >
        <textarea
          {...text("note")}
          rows={4}
          maxLength={NOTE_MAX}
          aria-describedby={form.describe("note", {
            hint: true,
            also: [`${fieldId("note")}-count`],
          })}
          className={cn(inputClassName, "resize-y")}
        />
      </Field>
    </div>
  );
}
