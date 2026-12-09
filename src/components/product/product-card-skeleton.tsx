import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { headingClassName } from "@/components/ui/heading";

/**
 * A ProductCard while it loads, line for line: photo, name (two lines on
 * the narrow cards below lg), two lines of description, price and a note.
 * A grid row is as tall as its tallest card, which usually has the note.
 */
export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton block className="aspect-4/5" />
      <div className={headingClassName("h4", "mt-4")}>
        <SkeletonLine className="w-3/4" />
        <SkeletonLine text="lg:hidden" className="w-1/2" />
      </div>
      <div className="mt-1 text-small">
        <SkeletonLine className="w-full" />
        <SkeletonLine className="w-2/3" />
      </div>
      <SkeletonLine text="mt-2 text-body" className="w-1/3" />
      <SkeletonLine text="mt-1 text-small" className="w-1/2" />
    </div>
  );
}
