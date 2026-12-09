import { LoadingStatus } from "@/components/layout/loading-status";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { cn } from "@/lib/utils/cn";
import { ORDER_FILTERS } from "./search";

/** An empty line of the given text size: sizes a tile from inside. */
function Spacer({ text }: { text: string }) {
  return <span className={cn("block h-[1lh]", text)} />;
}

/**
 * /admin while the session and orders load: greeting, tiles, search, tabs
 * and rows, each sized as DeskView sizes it (padding and lines, not fixed
 * heights), so the swap doesn't shift it at any width.
 */
export function DeskSkeleton({
  label = "Loading orders…",
  overview = true,
}: {
  label?: string;
  /** The orders desk has the overview strip; enquiries don't. */
  overview?: boolean;
} = {}) {
  return (
    <LoadingStatus label={label}>
      <div className="space-y-6">
        <SkeletonLine text="text-h2" className="w-56" />
        {/* OverviewStrip: label, number, detail. */}
        <div
          className={cn(
            "grid grid-cols-2 gap-3 lg:grid-cols-4",
            !overview && "hidden",
          )}
        >
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} block className="px-4 py-3 sm:px-5 sm:py-4">
              <Spacer text="text-label" />
              <Spacer text="mt-1 text-h3" />
              <Spacer text="text-small" />
            </Skeleton>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 space-y-4 lg:p-1">
            {/* OrderToolbar: search (a body line in a 44px input), tabs. */}
            <div className="space-y-3">
              <Skeleton
                block
                className="h-[calc(1lh+1rem+2px)] min-h-11 text-body"
              />
              <div className="-mx-4 flex gap-2 overflow-hidden px-4 lg:mx-0 lg:flex-wrap lg:px-0">
                {ORDER_FILTERS.map((tab) => (
                  <Skeleton
                    key={tab}
                    block
                    className="h-11 w-24 shrink-0 rounded-full"
                  />
                ))}
              </div>
            </div>
            {/* OrderList: ref and status, name and total, date. */}
            <ul className="divide-y divide-(--rule)/60 overflow-hidden rounded-brand border border-(--rule)">
              {[0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="space-y-1 px-4 py-3">
                  <SkeletonLine className="w-24" />
                  <SkeletonLine className="w-2/3" />
                  <SkeletonLine text="text-small" className="w-1/3" />
                </li>
              ))}
            </ul>
          </div>
          <Skeleton block className="hidden h-96 lg:block" />
        </div>
      </div>
    </LoadingStatus>
  );
}
