import type { ReactNode } from "react";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils/cn";

/** Shared input look: 44px tall, hairline in the heading colour. */
export const inputClassName = cn(
  "block min-h-11 w-full rounded-brand border border-(--heading) bg-transparent px-4 py-2",
  "font-body text-body text-(--fg)",
  "aria-invalid:border-2",
);

type FieldProps = {
  id: string;
  label: string;
  /** Under the label, e.g. "Earliest: 5 Dec". */
  hint?: ReactNode;
  error?: string;
  /** Extra text under the control: a counter or a gentle warning. */
  after?: ReactNode;
  children: ReactNode;
};

/**
 * Ids a control should list in aria-describedby: its hint and error (as
 * `Field` renders them), then any others it has, e.g. a counter.
 */
export function describedBy(
  id: string,
  {
    hint,
    error,
    also = [],
  }: { hint?: unknown; error?: string; also?: (string | false)[] },
): string | undefined {
  const ids = [hint && `${id}-hint`, error && `${id}-error`, ...also];
  return ids.filter(Boolean).join(" ") || undefined;
}

/** Label, hint, the control, and its error. */
export function Field({ id, label, hint, error, after, children }: FieldProps) {
  return (
    <div className="space-y-2">
      {/* Block, so the line is the label's own height (as its skeleton's). */}
      <label
        id={`${id}-label`}
        htmlFor={id}
        className={cn("block", eyebrowClassName)}
      >
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-small">
          {hint}
        </p>
      )}
      {children}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      {after}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-small font-semibold text-(--accent-text)">
      {children}
    </p>
  );
}
