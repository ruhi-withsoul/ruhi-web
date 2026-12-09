import { Check } from "lucide-react";
import { ORDER_STATUS_LABELS } from "@/features/account/messages";
import { formatShortDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils/cn";
import { STEP_NOTES } from "./messages";
import type { TrackStep } from "./steps";

const STATE_WORDS: Record<TrackStep["state"], string> = {
  done: "done",
  current: "where it is now",
  next: "still to come",
};

/**
 * An order's steps, top to bottom, joined by a line: done ones ticked and
 * dated, the current one ringed with a note on what it means, the rest
 * quiet. The words say the same as the marks, for screen readers.
 */
export function OrderTracker({ steps }: { steps: TrackStep[] }) {
  return (
    <ol aria-label="Order progress" className="lining-nums">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li
            key={step.status}
            aria-current={step.state === "current" ? "step" : undefined}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-8 bottom-0 left-[0.9375rem] w-px",
                  step.state === "done" ? "bg-(--heading)" : "bg-(--rule)",
                )}
              />
            )}
            <Marker state={step.state} />
            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  // Upcoming steps in plain body text: quieter, still AA.
                  step.state === "next"
                    ? "font-medium"
                    : "font-semibold text-(--heading)",
                )}
              >
                {ORDER_STATUS_LABELS[step.status]}
                <span className="sr-only">, {STATE_WORDS[step.state]}</span>
              </p>
              {step.at && (
                <p className="text-small tabular-nums">
                  {formatShortDateTime(new Date(step.at))}
                </p>
              )}
              {step.state === "current" && (
                <p className="mt-1">{STEP_NOTES[step.status]}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Marker({ state }: { state: TrackStep["state"] }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full border-2",
        state === "done" && "border-(--btn-bg) bg-(--btn-bg) text-(--btn-fg)",
        state === "current" && "border-(--heading)",
        state === "next" && "border-(--rule)",
      )}
    >
      {state === "done" && <Check className="size-4" />}
      {state === "current" && (
        <span className="size-3 rounded-full bg-(--heading)" />
      )}
    </span>
  );
}
