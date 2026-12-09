"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { addDays, formatShortDate } from "@/lib/dates";
import { cn } from "@/lib/utils/cn";
import {
  MAX_DAYS_AHEAD,
  NAME_MAX,
  NOTE_MAX,
  PHONE_MAX,
  TOWN_MAX,
  isOutsideKerala,
  type DetailsDraft,
  type FieldErrors,
  type SavedDetails,
} from "./details";
import { Field, inputClassName } from "@/components/ui/field";
import { useCheckoutForm } from "./use-checkout-form";

const OUTSIDE_KERALA_MESSAGE =
  "We deliver within Kerala for now. Tell us where, and we will see what we can do.";
const BLOCKED_MESSAGE = "Please remove the items marked above to continue.";

type CheckoutFormProps = {
  /** YYYY-MM-DD, from the server. */
  today: string;
  earliestDate: string;
  /** A bag line stops the order (sold out, gone, under the minimum). */
  blocked: boolean;
  pending: boolean;
  /** Field messages the server sent back. */
  serverErrors?: FieldErrors;
  /** A message for the whole form, e.g. the server could not be reached. */
  formError?: string | null;
  /** Called with details that passed the same checks the server makes. */
  onSubmit: (details: DetailsDraft) => void;
  /** Any edit: server messages are out of date from here. */
  onEdit?: () => void;
  /** A signed-in customer's saved details, for the fields still empty. */
  saved?: SavedDetails | null;
};

/**
 * Name, phone, where, when and a note. Checked here for quick feedback and again
 * on the server. Errors appear after the first try to send, are tied to
 * their fields (aria-describedby, aria-invalid), and focus moves to the
 * first one. What is typed is kept for the session.
 */
export function CheckoutForm({
  today,
  earliestDate,
  blocked,
  pending,
  serverErrors,
  formError,
  onSubmit,
  onEdit,
  saved,
}: CheckoutFormProps) {
  const form = useCheckoutForm({
    dates: { today, earliestDate },
    blocked,
    pending,
    serverErrors,
    onSubmit,
    onEdit,
    saved,
  });
  const { id, fieldId, details, shown } = form;
  const outside = isOutsideKerala(details.pincode);
  const noteLeft = NOTE_MAX - details.note.length;
  const earliestHint = `Earliest: ${formatShortDate(earliestDate)}`;

  return (
    <form noValidate onSubmit={form.submit} className="space-y-8">
      <Field id={fieldId("name")} label="Your name" error={shown.name}>
        <input
          {...form.inputProps("name")}
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX}
          required
          className={inputClassName}
        />
      </Field>

      <Field
        id={fieldId("phone")}
        label="Mobile number"
        hint="To find your order later, with its reference. Only we see it."
        error={shown.phone}
      >
        <input
          {...form.inputProps("phone", { hint: true })}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={PHONE_MAX}
          required
          className={cn(inputClassName, "max-w-64 tabular-nums")}
        />
      </Field>

      <Field id={fieldId("town")} label="Town or city" error={shown.town}>
        <input
          {...form.inputProps("town")}
          type="text"
          autoComplete="address-level2"
          maxLength={TOWN_MAX}
          required
          className={inputClassName}
        />
      </Field>

      <Field
        id={fieldId("pincode")}
        label="Pincode"
        error={shown.pincode}
        after={
          <p
            id={`${fieldId("pincode")}-note`}
            role="status"
            className="text-small"
          >
            {outside ? OUTSIDE_KERALA_MESSAGE : ""}
          </p>
        }
      >
        <input
          {...form.inputProps("pincode", {
            clean: (value) => value.replace(/\D/g, "").slice(0, 6),
            also: [outside && `${fieldId("pincode")}-note`],
          })}
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          pattern="[0-9]{6}"
          className={cn(inputClassName, "max-w-48 tabular-nums")}
        />
      </Field>

      <Field
        id={fieldId("neededBy")}
        label="Needed by"
        hint={earliestHint}
        error={shown.neededBy}
      >
        <DatePicker
          id={fieldId("neededBy")}
          labelId={`${fieldId("neededBy")}-label`}
          value={details.neededBy}
          min={earliestDate}
          max={addDays(today, MAX_DAYS_AHEAD)}
          onChange={(date) => form.update("neededBy", date)}
          invalid={form.invalid("neededBy")}
          describedBy={form.describe("neededBy", { hint: true })}
          className="max-w-64"
        />
      </Field>

      <Field
        id={fieldId("note")}
        label="Note (optional)"
        hint="A message for the card, colours, or anything we should know."
        error={shown.note}
        after={
          <p
            id={`${fieldId("note")}-count`}
            className="text-right text-small tabular-nums"
            aria-live={noteLeft <= 20 ? "polite" : "off"}
          >
            {details.note.length} / {NOTE_MAX}
          </p>
        }
      >
        <textarea
          {...form.inputProps("note", {
            hint: true,
            also: [`${fieldId("note")}-count`],
          })}
          rows={4}
          maxLength={NOTE_MAX}
          className={cn(inputClassName, "resize-y")}
        />
      </Field>

      <div className="space-y-3">
        {formError && (
          <p role="alert" className="font-semibold text-(--accent-text)">
            {formError}
          </p>
        )}
        {blocked && (
          <p
            id={`${id}-blocked`}
            className="font-semibold text-(--accent-text)"
          >
            {BLOCKED_MESSAGE}
          </p>
        )}
        <Button
          type="submit"
          aria-disabled={blocked || pending || undefined}
          aria-describedby={blocked ? `${id}-blocked` : undefined}
          className={cn(
            "w-full sm:w-auto",
            (blocked || pending) && "cursor-not-allowed opacity-50",
          )}
        >
          <MessageCircle aria-hidden="true" className="size-5" />
          {pending ? "Preparing your order…" : "Send order on WhatsApp"}
        </Button>
        <p className="text-small">
          WhatsApp opens with your order written out. Press send, and we will
          reply to confirm the price, delivery and timeline.
        </p>
      </div>
    </form>
  );
}
