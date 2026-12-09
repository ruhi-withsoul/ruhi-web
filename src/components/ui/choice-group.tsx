"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { describedBy } from "./field";
import { eyebrowClassName } from "./eyebrow";
import { pillClassName } from "./pill";

export type Choice<T extends string> = {
  value: T;
  label: string;
  /** A line under the label; shown by the "cards" look only. */
  description?: string;
};

type BaseProps<T extends string> = {
  /** Put on the first input, so focus can move to the group. */
  id: string;
  /** Shared by the inputs; one group of radios per name. */
  name: string;
  legend: string;
  options: readonly Choice<T>[];
  hint?: ReactNode;
  error?: string;
  /** "pills" wrap in a row; "cards" stack, then sit side by side from sm. */
  look?: "pills" | "cards";
  className?: string;
};

type ChoiceGroupProps<T extends string> = BaseProps<T> &
  (
    | { multiple?: false; value: T | ""; onChange: (value: T) => void }
    | { multiple: true; value: readonly T[]; onChange: (value: T[]) => void }
  );

/** The focus ring moves from the hidden input to its visible label. */
const FOCUS_RING =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--focus)";

/**
 * A group of choices as pills or cards: real radios (one) or checkboxes
 * (`multiple`), visually hidden inside their labels, so arrows, Space and
 * screen readers work as they do for any form. A fieldset and legend name
 * the group; its hint and error are tied to it.
 */
export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const {
    id,
    name,
    legend,
    options,
    hint,
    error,
    look = "pills",
    className,
  } = props;
  const chosen = (value: T) =>
    props.multiple ? props.value.includes(value) : props.value === value;

  function toggle(value: T) {
    if (!props.multiple) {
      props.onChange(value);
      return;
    }
    const next = chosen(value)
      ? props.value.filter((v) => v !== value)
      : [...props.value, value];
    props.onChange(next);
  }

  return (
    <fieldset
      aria-describedby={describedBy(id, { hint, error })}
      className={cn("min-w-0 space-y-3", className)}
    >
      <legend className={cn("mb-2 block", eyebrowClassName)}>{legend}</legend>
      {hint && (
        <p id={`${id}-hint`} className="text-small">
          {hint}
        </p>
      )}
      <div
        className={cn(
          look === "pills"
            ? "flex flex-wrap gap-2.5"
            : "grid gap-3 sm:auto-cols-fr sm:grid-flow-col",
        )}
      >
        {options.map((option, index) => {
          const on = chosen(option.value);
          return (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer select-none",
                FOCUS_RING,
                look === "pills"
                  ? pillClassName({
                      interactive: true,
                      active: on,
                      className: "gap-2",
                    })
                  : cn(
                      "flex min-h-11 flex-col gap-1 rounded-brand border p-4 sm:p-5",
                      "transition-colors duration-(--duration-fast) ease-brand",
                      on
                        ? "border-(--heading) bg-(--heading)/10"
                        : "border-(--rule) hover:bg-(--heading)/5",
                    ),
              )}
            >
              <input
                id={index === 0 ? id : undefined}
                type={props.multiple ? "checkbox" : "radio"}
                name={name}
                value={option.value}
                checked={on}
                onChange={() => toggle(option.value)}
                aria-invalid={error ? true : undefined}
                className="sr-only"
              />
              {look === "pills" ? (
                <>
                  {props.multiple && on && (
                    <Check aria-hidden="true" className="-ml-1 size-4" />
                  )}
                  {option.label}
                </>
              ) : (
                <>
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-(--heading)">
                      {option.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border transition-colors duration-(--duration-fast) ease-brand",
                        on
                          ? "border-(--btn-bg) bg-(--btn-bg) text-(--btn-fg)"
                          : "border-(--rule)",
                      )}
                    >
                      {on && <Check className="size-3.5" />}
                    </span>
                  </span>
                  {option.description && (
                    <span className="text-small">{option.description}</span>
                  )}
                </>
              )}
            </label>
          );
        })}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="text-small font-semibold text-(--accent-text)"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
