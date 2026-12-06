import { LoadingStatus } from "@/components/layout/loading-status";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";

/** /admin/team while the session and team load: heading, form, rows. */
export function TeamSkeleton() {
  return (
    <LoadingStatus label="Loading the team…">
      <div className="mx-auto max-w-3xl space-y-10">
        <SkeletonLine text="text-h2" className="w-48" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton block className="h-11" />
          <Skeleton block className="h-11" />
        </div>
        <div className="space-y-px">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} block className="h-24" />
          ))}
        </div>
      </div>
    </LoadingStatus>
  );
}
