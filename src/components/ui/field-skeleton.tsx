import { eyebrowClassName } from "./eyebrow";
import { cn } from "@/lib/utils/cn";
import { Skeleton } from "./skeleton";
import { SkeletonLine } from "./skeleton-line";

/** A form field while it loads: label line, then a 44px input (as <Field> or <Select>). */
export function FieldSkeleton({
  inputClassName,
  className,
}: {
  /** Width of the input, e.g. "max-w-48" for a pincode; "text-small" for a <Select>. */
  inputClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <SkeletonLine text={eyebrowClassName} className="w-24" />
      {/* As tall as the real input: a body line, py-2 and a 1px border. */}
      <Skeleton
        block
        className={cn(
          "h-[calc(1lh+1rem+2px)] min-h-11 w-full text-body",
          inputClassName,
        )}
      />
    </div>
  );
}
