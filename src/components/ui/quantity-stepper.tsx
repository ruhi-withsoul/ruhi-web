"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { clampQuantity, MAX_QUANTITY, parseQuantity } from "@/lib/quantity";
import { cn } from "@/lib/utils/cn";

type QuantityStepperProps = {
  value: number;
  onChange: (quantity: number) => void;
  /** The minimum order; the hint "Minimum order: N" shows when above 1. */
  min?: number;
  max?: number;
  /** Visible label. Name the item when there are several (the cart). */
  label?: string;
  className?: string;
};

/**
 * − [ 25 ] + with a typed input. Controlled, so the product page and the
 * Phase 6 cart can both use it. Typing is free until blur or Enter, then
 * the value is clamped to [min, max]. At a limit the button is
 * aria-disabled rather than disabled, so keyboard focus isn't lost.
 */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = MAX_QUANTITY,
  label = "Quantity",
  className,
}: QuantityStepperProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  // What's in the box while typing; null once committed.
  const [draft, setDraft] = useState<string | null>(null);

  const current = draft === null ? value : parseQuantity(draft, min, max);
  const set = (next: number) => {
    setDraft(null);
    onChange(clampQuantity(next, min, max));
  };
  const atMin = current <= min;
  const atMax = current >= max;

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") set(current);
    else if (event.key === "ArrowUp") {
      event.preventDefault();
      set(current + 1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      set(current - 1);
    }
  }

  const stepClass = (disabled: boolean) =>
    iconButtonClassName(
      cn(disabled && "cursor-not-allowed opacity-50 hover:bg-transparent"),
    );

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="font-body text-label font-semibold tracking-label text-(--accent-text) uppercase"
      >
        {label}
      </label>
      <div className="mt-2 flex w-fit items-center rounded-brand border border-(--heading)">
        <button
          type="button"
          aria-label="Decrease quantity"
          aria-disabled={atMin || undefined}
          onClick={() => !atMin && set(current - 1)}
          className={stepClass(atMin)}
        >
          <Minus aria-hidden="true" className="size-4" />
        </button>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          value={draft ?? String(value)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => draft !== null && set(current)}
          onKeyDown={onKeyDown}
          aria-describedby={min > 1 ? hintId : undefined}
          className="h-11 w-16 bg-transparent text-center font-body text-body font-semibold text-(--fg) tabular-nums"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          aria-disabled={atMax || undefined}
          onClick={() => !atMax && set(current + 1)}
          className={stepClass(atMax)}
        >
          <Plus aria-hidden="true" className="size-4" />
        </button>
      </div>
      {min > 1 && (
        <p id={hintId} className="mt-2 text-small">
          Minimum order: {min}
        </p>
      )}
      {/* The buttons change the number without moving focus: say it. */}
      <p aria-live="polite" className="sr-only">
        {draft === null ? `${label}: ${value}` : ""}
      </p>
    </div>
  );
}
