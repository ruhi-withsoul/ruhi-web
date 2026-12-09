"use client";

import { ChoiceGroup } from "@/components/ui/choice-group";
import { Field, inputClassName } from "@/components/ui/field";
import { EXTRAS, PACKAGING } from "@/lib/enquiry-options";
import { STEPS, THEME_MAX } from "./details";
import { StepHeading } from "./step-heading";
import type { EnquiryFormState } from "./use-enquiry-form";

/** Step 3: pouches or boxes, the little extras, and the colours. */
export function StyleStep({ form }: { form: EnquiryFormState }) {
  const { fieldId, shown } = form;
  const { packaging, extras, theme } = form.form;

  return (
    <div className="space-y-8">
      <StepHeading
        id={form.headingId}
        intro="Each one is filled and tied by hand. Choose what feels right, or let us help."
      >
        {STEPS[2].title}
      </StepHeading>

      <ChoiceGroup
        id={fieldId("packaging")}
        name="packaging"
        legend="Packaging"
        look="cards"
        options={PACKAGING}
        value={packaging}
        onChange={(value) => form.update("packaging", value)}
        error={shown.packaging}
      />

      <ChoiceGroup
        id={fieldId("extras")}
        name="extras"
        legend="Anything else? (optional)"
        multiple
        options={EXTRAS}
        value={extras}
        onChange={(value) => form.update("extras", value)}
        error={shown.extras}
      />

      <Field
        id={fieldId("theme")}
        label="Colours or theme (optional)"
        hint="For example, ivory and gold, or the colours of the saree."
        error={shown.theme}
      >
        <input
          id={fieldId("theme")}
          name="theme"
          type="text"
          value={theme}
          onChange={(event) => form.update("theme", event.target.value)}
          maxLength={THEME_MAX}
          autoComplete="off"
          aria-invalid={form.invalid("theme")}
          aria-describedby={form.describe("theme", { hint: true })}
          className={inputClassName}
        />
      </Field>
    </div>
  );
}
