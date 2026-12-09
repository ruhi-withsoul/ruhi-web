import { SkeletonLine } from "@/components/ui/skeleton-line";
import { cn } from "@/lib/utils/cn";

/**
 * Breadcrumbs while they load: one row as tall as the real one, whose
 * links are 44px tap targets (taller than the line of text).
 */
export function BreadcrumbsSkeleton({ className }: { className?: string }) {
  return (
    <SkeletonLine
      text="min-h-11 text-small"
      className={cn("w-48", className)}
    />
  );
}
