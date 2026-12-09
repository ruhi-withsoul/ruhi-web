import { LoadingStatus } from "@/components/layout/loading-status";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";

/** One field as TrackView draws it: label, hint, then a 44px input. */
function FieldWithHint() {
  return (
    <div className="space-y-2">
      <SkeletonLine text={eyebrowClassName} className="w-32" />
      <SkeletonLine text="text-small" className="w-56 max-w-full" />
      <Skeleton
        block
        className="h-[calc(1lh+1rem+2px)] min-h-11 w-full text-body"
      />
    </div>
  );
}

/**
 * The track form's shape while it loads (it reads ?ref= in the browser):
 * two fields side by side from sm, then the button. Same spacing as
 * TrackView, so nothing moves when it arrives.
 */
export function TrackSkeleton() {
  return (
    <LoadingStatus label="Loading…">
      <div className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <FieldWithHint />
          <FieldWithHint />
        </div>
        <Skeleton block className="h-11 w-full sm:w-48" />
      </div>
    </LoadingStatus>
  );
}
