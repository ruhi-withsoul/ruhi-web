import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Shared input look: 44px tall, hairline in the heading colour. */
export const inputClassName = cn(
  "block min-h-11 w-full rounded-brand border border-(--heading) bg-transparent px-4 py-2",
  "font-body text-body text-(--fg)",
  "aria-invalid:border-2",
);

export const labelClassName =
  "font-body text-label font-semibold tracking-label text-(--accent-text) uppercase";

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

/** Ids a control should list in aria-describedby. */
export function describedBy(
  id: string,
  { hint, error }: { hint?: unknown; error?: string },
): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null];
  return ids.filter(Boolean).join(" ") || undefined;
}

/** Label, hint, the control, and its error. */
export function Field({ id, label, hint, error, after, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <label id={`${id}-label`} htmlFor={id} className={labelClassName}>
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

export function FieldError({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <p id={id} className="text-small font-semibold text-(--accent-text)">
      {children}
    </p>
  );
}
