import { LoadingStatus } from "@/components/layout/loading-status";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";

/**
 * /admin/team while the session and team load, as an owner sees it (the
 * one who manages it): heading and intro, the invite form, then the
 * members. Same spacing and line heights as TeamView.
 */
export function TeamSkeleton() {
  return (
    <LoadingStatus label="Loading the team…">
      <div className="mx-auto max-w-3xl space-y-10">
        <div className="space-y-2">
          <SkeletonLine text="text-h2" className="w-48" />
          <div>
            <SkeletonLine className="w-full" />
            <SkeletonLine className="w-1/2" />
            {/* The intro runs to a third line on phones. */}
            <SkeletonLine text="sm:hidden" className="w-1/3" />
          </div>
        </div>

        {/* InviteForm: name and email, then the button. */}
        <div className="space-y-4">
          <SkeletonLine text="text-h4" className="w-40" />
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldSkeleton />
              <FieldSkeleton />
            </div>
            <Skeleton block className="h-11 w-28" />
          </div>
        </div>

        {/* Rows: name and role, email, since when. */}
        <div className="space-y-4">
          <SkeletonLine text="text-h4" className="w-44" />
          <ul className="divide-y divide-(--rule) border-y border-(--rule)">
            {[0, 1, 2].map((i) => (
              <li key={i} className="space-y-1 py-4">
                {/* As tall as the role pill beside the name. */}
                <SkeletonLine text="min-h-8" className="w-40" />
                <SkeletonLine text="text-small" className="w-56 max-w-full" />
                <SkeletonLine text="text-small" className="w-28" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LoadingStatus>
  );
}
