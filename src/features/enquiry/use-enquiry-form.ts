"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { describedBy } from "@/components/ui/field";
import {
  FIELD_ORDER,
  LAST_STEP,
  checkEnquiry,
  errorsForStep,
  firstStepWithErrors,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryForm,
  type StepIndex,
} from "./details";
import { loadEnquiry, saveEnquiryForm } from "./session";

type EnquiryFormOptions = {
  /** YYYY-MM-DD in India, read in the browser. */
  today: string;
  pending: boolean;
  /** Called with a form that passed the same checks the server makes. */
  onSubmit: (form: EnquiryForm) => void;
  /** Any edit: server messages are out of date from here. */
  onEdit?: () => void;
};

export type EnquiryFormState = ReturnType<typeof useEnquiryForm>;

/**
 * The enquiry form, one step at a time. Continue checks only the step in
 * view; errors then update as you type. A finished step can be revisited
 * from the progress bar or the summary. On every step change focus moves
 * to the step's heading, so screen readers hear where they are. The form
 * and the step are kept for the session.
 */
export function useEnquiryForm({
  today,
  pending,
  onSubmit,
  onEdit,
}: EnquiryFormOptions) {
  const id = useId();
  const fieldId = (field: EnquiryField) => `${id}-${field}`;
  const headingId = `${id}-step-heading`;
  // Mounted only in the browser (the page waits for "today"), so reading
  // sessionStorage here can't cause a hydration mismatch.
  const [initial] = useState(loadEnquiry);
  const [form, setForm] = useState<EnquiryForm>(initial.form);
  const [step, setStep] = useState<StepIndex>(initial.step);
  // The furthest step reached: steps up to it can be opened directly.
  const [reached, setReached] = useState<StepIndex>(initial.step);
  const [tried, setTried] = useState(false);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const moved = useRef(false);
  const shown = errors;

  // After a step change (never on first load), focus the new heading.
  useEffect(() => {
    if (!moved.current) return;
    const heading = document.getElementById(headingId);
    heading?.focus({ preventScroll: true });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading?.scrollIntoView({
      block: "nearest",
      behavior: still ? "auto" : "smooth",
    });
  }, [step, headingId]);

  function focusFirst(found: EnquiryErrors) {
    const first = FIELD_ORDER.find((field) => found[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  }

  function show(next: StepIndex) {
    moved.current = true;
    setStep(next);
    setReached((current) => (next > current ? next : current));
    saveEnquiryForm({ form, step: next });
  }

  function stepErrors(next: EnquiryForm, at: StepIndex): EnquiryErrors {
    const check = checkEnquiry(next, today);
    return check.ok ? {} : errorsForStep(check.errors, at);
  }

  function update<F extends EnquiryField>(field: F, value: EnquiryForm[F]) {
    const next = { ...form, [field]: value };
    setForm(next);
    saveEnquiryForm({ form: next, step });
    onEdit?.();
    if (tried) setErrors(stepErrors(next, step));
  }

  /** Fill fields that are still empty, e.g. from a signed-in account. */
  const fillEmpty = useCallback(
    (values: Partial<Pick<EnquiryForm, "name" | "town" | "pincode">>) =>
      setForm((current) => {
        const next = { ...current };
        for (const field of ["name", "town", "pincode"] as const) {
          const value = values[field];
          if (value && !next[field].trim()) next[field] = value;
        }
        return next;
      }),
    [],
  );

  /** Check this step; go on if it is complete. */
  function next() {
    const found = stepErrors(form, step);
    if (Object.keys(found).length > 0) {
      setTried(true);
      setErrors(found);
      focusFirst(found);
      return;
    }
    setTried(false);
    setErrors({});
    if (step < LAST_STEP) show((step + 1) as StepIndex);
  }

  function back() {
    setTried(false);
    setErrors({});
    if (step > 0) show((step - 1) as StepIndex);
  }

  /** Open a step already reached (from the progress bar or summary). */
  function goTo(target: StepIndex) {
    if (target > reached || target === step) return;
    setTried(false);
    setErrors({});
    show(target);
  }

  /**
   * Point at problems, ours or the server's: open the first step with one
   * and focus its first field.
   */
  function showErrors(found: EnquiryErrors) {
    setTried(true);
    const target = firstStepWithErrors(found) ?? step;
    const here = errorsForStep(found, target);
    setErrors(here);
    if (target !== step) show(target);
    // After the step renders.
    requestAnimationFrame(() => focusFirst(here));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (step < LAST_STEP) {
      next();
      return;
    }
    const check = checkEnquiry(form, today);
    if (!check.ok) {
      showErrors(check.errors);
      return;
    }
    setErrors({});
    onSubmit(form);
  }

  const describe = (
    field: EnquiryField,
    options: { hint?: boolean; also?: (string | false)[] } = {},
  ) =>
    describedBy(fieldId(field), {
      hint: options.hint,
      error: shown[field],
      also: options.also,
    });

  return {
    id,
    fieldId,
    headingId,
    form,
    step,
    reached,
    shown,
    update,
    fillEmpty,
    next,
    back,
    goTo,
    submit,
    showErrors,
    describe,
    invalid: (field: EnquiryField) => (shown[field] ? true : undefined),
  };
}
