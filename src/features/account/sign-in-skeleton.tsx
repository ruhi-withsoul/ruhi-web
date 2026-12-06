import { LoadingStatus } from "@/components/layout/loading-status";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";

/**
 * The sign-in form's shape while it loads (it reads ?next= in the
 * browser): email, the code button, "or", Google. Same spacing and line
 * heights as SignInForm, so nothing moves when it arrives.
 */
export function SignInSkeleton() {
  return (
    <LoadingStatus label="Loading sign-in…">
      <div className="space-y-8">
        <div className="space-y-6">
          <FieldSkeleton />
          <Skeleton block className="h-11 w-full sm:w-52" />
        </div>
        <div className="flex items-center gap-4">
          <span className="h-px flex-1 bg-(--rule)" />
          <SkeletonLine text="text-small" className="w-5" />
          <span className="h-px flex-1 bg-(--rule)" />
        </div>
        <Skeleton block className="h-11 w-full sm:w-56" />
      </div>
    </LoadingStatus>
  );
}
