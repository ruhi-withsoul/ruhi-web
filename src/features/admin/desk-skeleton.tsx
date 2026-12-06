import { LoadingStatus } from "@/components/layout/loading-status";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";

/** /admin while the session and orders load: greeting, tiles, search, tabs, rows. */
export function DeskSkeleton() {
  return (
    <LoadingStatus label="Loading orders…">
      <div className="space-y-6">
        <SkeletonLine text="text-h2" className="w-56" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} block className="h-28" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]">
          <div className="space-y-3">
            <Skeleton block className="h-11" />
            <div className="flex gap-2">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} block className="h-11 w-24 rounded-full" />
              ))}
            </div>
            <div className="space-y-px">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} block className="h-24" />
              ))}
            </div>
          </div>
          <Skeleton block className="hidden h-96 lg:block" />
        </div>
      </div>
    </LoadingStatus>
  );
}
