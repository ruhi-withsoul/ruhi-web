"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { pillClassName } from "@/components/ui/pill";
import { buttonClassName } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { addDays, formatShortDate } from "@/lib/dates";
import { cn } from "@/lib/utils/cn";
import {
  CITIES,
  MAX_DAYS_AHEAD,
  NAME_MAX,
  NOTE_MAX,
  OTHER_CITY,
  OTHER_CITY_MAX,
  checkDetails,
  isOutsideKerala,
  type DetailsDraft,
  type DetailsField,
  type FieldErrors,
} from "./details";
import {
  Field,
  FieldError,
  describedBy,
  inputClassName,
  labelClassName,
} from "./field";
import { loadDetails, saveDetails } from "./session";

export const OUTSIDE_KERALA_MESSAGE =
  "We deliver within Kerala for now. Tell us where, and we will see what we can do.";
export const BLOCKED_MESSAGE =
  "Please remove the items marked above to continue.";

/** Fields in page order, for moving focus to the first problem. */
const ORDER: DetailsField[] = [
  "name",
  "city",
  "otherCity",
  "pincode",
  "neededBy",
  "note",
];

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
};

/**
 * Name, where, when and a note. Checked here for quick feedback and again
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
}: CheckoutFormProps) {
  const id = useId();
  const fieldId = (field: DetailsField) => `${id}-${field}`;
  // The form mounts only after the bag has loaded in the browser, so
  // reading sessionStorage here can't cause a hydration mismatch.
  const [details, setDetails] = useState<DetailsDraft>(loadDetails);
  const [tried, setTried] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Server messages replace ours; show them and move focus.
  useEffect(() => {
    if (serverErrors) focusFirst(serverErrors);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per response
  }, [serverErrors]);

  const shown: FieldErrors = { ...errors, ...serverErrors };
  const dates = { today, earliestDate };

  function update<K extends DetailsField>(field: K, value: DetailsDraft[K]) {
    const next = { ...details, [field]: value };
    setDetails(next);
    saveDetails(next);
    onEdit?.();
    if (tried) {
      const check = checkDetails(next, dates);
      setErrors(check.ok ? {} : check.errors);
    }
  }

  function focusFirst(found: FieldErrors) {
    const first = ORDER.find((field) => found[field]);
    if (!first) return;
    const target =
      first === "city"
        ? document.querySelector<HTMLInputElement>(`input[name="${id}-city"]`)
        : document.getElementById(fieldId(first));
    target?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (blocked || pending) return;
    setTried(true);
    const check = checkDetails(details, dates);
    if (!check.ok) {
      setErrors(check.errors);
      focusFirst(check.errors);
      return;
    }
    setErrors({});
    onSubmit(details);
  }

  const invalid = (field: DetailsField) => (shown[field] ? true : undefined);
  const outside = isOutsideKerala(details.pincode);
  const noteLeft = NOTE_MAX - details.note.length;
  const earliestHint = `Earliest: ${formatShortDate(earliestDate)}`;

  return (
    <form noValidate onSubmit={submit} className="space-y-8">
      <Field id={fieldId("name")} label="Your name" error={shown.name}>
        <input
          id={fieldId("name")}
          name="name"
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX}
          required
          value={details.name}
          onChange={(e) => update("name", e.target.value)}
          aria-invalid={invalid("name")}
          aria-describedby={describedBy(fieldId("name"), { error: shown.name })}
          className={inputClassName}
        />
      </Field>

      <fieldset
        className="space-y-2"
        aria-describedby={shown.city ? `${fieldId("city")}-error` : undefined}
      >
        <legend className={labelClassName}>Deliver to</legend>
        <div className="flex flex-wrap gap-2 pt-2">
          {CITIES.map((city) => (
            <label key={city} className="cursor-pointer">
              <input
                type="radio"
                name={`${id}-city`}
                value={city}
                checked={details.city === city}
                onChange={() => update("city", city)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  pillClassName({
                    interactive: true,
                    active: details.city === city,
                  }),
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus)",
                )}
              >
                {city}
              </span>
            </label>
          ))}
        </div>
        {shown.city && (
          <FieldError id={`${fieldId("city")}-error`}>{shown.city}</FieldError>
        )}
      </fieldset>

      {details.city === OTHER_CITY && (
        <Field
          id={fieldId("otherCity")}
          label="Town or city"
          error={shown.otherCity}
        >
          <input
            id={fieldId("otherCity")}
            name="otherCity"
            type="text"
            autoComplete="address-level2"
            maxLength={OTHER_CITY_MAX}
            value={details.otherCity}
            onChange={(e) => update("otherCity", e.target.value)}
            aria-invalid={invalid("otherCity")}
            aria-describedby={describedBy(fieldId("otherCity"), {
              error: shown.otherCity,
            })}
            className={inputClassName}
          />
        </Field>
      )}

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
          id={fieldId("pincode")}
          name="pincode"
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          pattern="[0-9]{6}"
          value={details.pincode}
          onChange={(e) =>
            update("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))
          }
          aria-invalid={invalid("pincode")}
          aria-describedby={
            [
              describedBy(fieldId("pincode"), { error: shown.pincode }),
              outside ? `${fieldId("pincode")}-note` : null,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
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
          onChange={(date) => update("neededBy", date)}
          invalid={invalid("neededBy")}
          describedBy={describedBy(fieldId("neededBy"), {
            hint: true,
            error: shown.neededBy,
          })}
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
          id={fieldId("note")}
          name="note"
          rows={4}
          maxLength={NOTE_MAX}
          value={details.note}
          onChange={(e) => update("note", e.target.value)}
          aria-invalid={invalid("note")}
          aria-describedby={`${describedBy(fieldId("note"), {
            hint: true,
            error: shown.note,
          })} ${fieldId("note")}-count`}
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
        <button
          type="submit"
          aria-disabled={blocked || pending || undefined}
          aria-describedby={blocked ? `${id}-blocked` : undefined}
          className={buttonClassName(
            "primary",
            cn(
              "w-full sm:w-auto",
              (blocked || pending) && "cursor-not-allowed opacity-50",
            ),
          )}
        >
          <MessageCircle aria-hidden="true" className="size-5" />
          {pending ? "Preparing your order…" : "Send order on WhatsApp"}
        </button>
        <p className="text-small">
          WhatsApp opens with your order written out. Press send, and we will
          reply to confirm the price, delivery and timeline.
        </p>
      </div>
    </form>
  );
}
