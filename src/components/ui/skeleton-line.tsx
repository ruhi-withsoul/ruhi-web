import { cn } from "@/lib/utils/cn";
import { Skeleton } from "./skeleton";

/**
 * One line of text while it loads: as tall as the real line (1lh in the
 * same text size), with the bar centred in it, so the content that
 * replaces it doesn't shift anything below. `text` is the size class of
 * the text it stands for, e.g. "text-h1"; omit it to inherit.
 */
export function SkeletonLine({
  text,
  className,
}: {
  text?: string;
  /** Width of the bar, e.g. "w-2/3". */
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("flex h-[1lh] items-center", text)}>
      <Skeleton className={cn("h-[0.6em]", className)} />
    </div>
  );
}
