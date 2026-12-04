"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  checkDetails,
  type DetailsDraft,
  type DetailsField,
  type FieldErrors,
} from "./details";
import { describedBy } from "./field";
import { loadDetails, saveDetails } from "./session";

/** Fields in page order, for moving focus to the first problem. */
const ORDER: DetailsField[] = ["name", "town", "pincode", "neededBy", "note"];

type CheckoutFormOptions = {
  dates: { today: string; earliestDate: string };
  /** A bag line stops the order; submitting does nothing. */
  blocked: boolean;
  pending: boolean;
  /** Field messages the server sent back; they win over ours. */
  serverErrors?: FieldErrors;
  /** Called with details that passed the same checks the server makes. */
  onSubmit: (details: DetailsDraft) => void;
  /** Any edit: server messages are out of date from here. */
  onEdit?: () => void;
};

type InputOptions = {
  /** The field shows a hint under its label. */
  hint?: boolean;
  /** More ids for aria-describedby, e.g. a counter. */
  also?: (string | false)[];
  /** Tidy what was typed before keeping it, e.g. digits only. */
  clean?: (value: string) => string;
};

/**
 * The checkout details form: what is typed (kept for the session), errors
 * that appear after the first try to send and update as you type, and
 * focus on the first problem (ours or the server's).
 */
export function useCheckoutForm({
  dates,
  blocked,
  pending,
  serverErrors,
  onSubmit,
  onEdit,
}: CheckoutFormOptions) {
  const id = useId();
  const fieldId = (field: DetailsField) => `${id}-${field}`;
  // The form mounts only after the bag has loaded in the browser, so
  // reading sessionStorage here can't cause a hydration mismatch.
  const [details, setDetails] = useState<DetailsDraft>(loadDetails);
  const [tried, setTried] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const shown: FieldErrors = { ...errors, ...serverErrors };

  function focusFirst(found: FieldErrors) {
    const first = ORDER.find((field) => found[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  }

  // Once per server response.
  const onServerErrors = useEffectEvent(focusFirst);
  useEffect(() => {
    if (serverErrors) onServerErrors(serverErrors);
  }, [serverErrors]);

  function update(field: DetailsField, value: string) {
    const next = { ...details, [field]: value };
    setDetails(next);
    saveDetails(next);
    onEdit?.();
    if (tried) {
      const check = checkDetails(next, dates);
      setErrors(check.ok ? {} : check.errors);
    }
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

  const describe = (field: DetailsField, options: InputOptions = {}) =>
    describedBy(fieldId(field), {
      hint: options.hint,
      error: shown[field],
      also: options.also,
    });

  /** Props that bind a text input or textarea to `field`. */
  function inputProps(field: DetailsField, options: InputOptions = {}) {
    const { clean = (value: string) => value } = options;
    return {
      id: fieldId(field),
      name: field,
      value: details[field],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        update(field, clean(event.target.value)),
      "aria-invalid": invalid(field),
      "aria-describedby": describe(field, options),
    };
  }

  return {
    id,
    fieldId,
    details,
    shown,
    update,
    submit,
    invalid,
    describe,
    inputProps,
  };
}
