import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { STEPS, type StepIndex } from "./details";

type StepProgressProps = {
  step: StepIndex;
  /** The furthest step reached; it and those before it can be opened. */
  reached: StepIndex;
  onGoTo: (step: StepIndex) => void;
};

/**
 * Four bars with the steps' short names under them. Steps already reached
 * are buttons; the one in view is marked aria-current. "Step 2 of 4" says
 * the same in words, so the colours are never the only sign.
 */
export function StepProgress({ step, reached, onGoTo }: StepProgressProps) {
  return (
    <nav aria-label="Enquiry steps">
      <p className="text-small" aria-hidden="true">
        Step {step + 1} of {STEPS.length}
      </p>
      <ol className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        {STEPS.map((item, index) => {
          const current = index === step;
          const done = index < step || (index <= reached && !current);
          const open = index <= reached && !current;
          const label = (
            <>
              <span
                aria-hidden="true"
                className="block h-1 overflow-hidden rounded-full bg-(--rule)"
              >
                <span
                  className={cn(
                    "block h-full origin-left rounded-full bg-(--heading) transition-transform duration-(--duration-slow) ease-brand",
                    index <= step ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
              <span
                className={cn(
                  "mt-2 flex items-center gap-1 text-small",
                  current ? "font-bold text-(--heading)" : "font-medium",
                )}
              >
                {done && !current && (
                  <Check aria-hidden="true" className="size-3.5 shrink-0" />
                )}
                <span className="truncate">{item.short}</span>
                <span className="sr-only">
                  {current
                    ? ", this step"
                    : done
                      ? ", done"
                      : ", still to come"}
                </span>
              </span>
            </>
          );
          return (
            <li key={item.id} aria-current={current ? "step" : undefined}>
              {open ? (
                <button
                  type="button"
                  onClick={() => onGoTo(index as StepIndex)}
                  className="block min-h-11 w-full rounded-brand text-left"
                >
                  {label}
                </button>
              ) : (
                <div className="min-h-11">{label}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
