import { LoadingStatus } from "@/components/layout/loading-status";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { accountClassName } from "./account-layout";

/**
 * /account while the session and orders load: heading and sign-out, the
 * three saved-detail fields, and two order cards, in the page's columns. Same spacing and line
 * heights as the page, so the swap doesn't shift it.
 */
export function AccountSkeleton() {
  return (
    <LoadingStatus label="Loading your account…">
      <div className={accountClassName.page}>
        <div className="space-y-4">
          <SkeletonLine text="text-h1" className="w-2/3" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SkeletonLine className="w-64 max-w-full" />
            <Skeleton block className="h-11 w-28" />
          </div>
        </div>

        <div className={accountClassName.columns}>
          <div className={accountClassName.details}>
            <div className="space-y-2">
              <SkeletonLine text="text-h3" className="w-40" />
              <SkeletonLine className="w-64 max-w-full" />
            </div>
            <div className="space-y-6">
              <FieldSkeleton />
              <FieldSkeleton />
              <FieldSkeleton inputClassName="max-w-48" />
              <Skeleton block className="h-11 w-36" />
            </div>
          </div>

          <div className={accountClassName.orders}>
            <SkeletonLine text="text-h3" className="w-40" />
            <ul className={accountClassName.orderList}>
              {[0, 1].map((i) => (
                <li
                  key={i}
                  className="space-y-4 rounded-brand border border-(--rule) p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <SkeletonLine text="text-h4" className="w-32" />
                    <Skeleton block className="h-8 w-24 rounded-full" />
                  </div>
                  <SkeletonLine text="text-small" className="w-3/5" />
                  <div className="space-y-1">
                    <SkeletonLine className="w-4/5" />
                    <SkeletonLine className="w-2/3" />
                  </div>
                  <div className="border-t border-(--rule) pt-3">
                    <SkeletonLine className="w-full" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </LoadingStatus>
  );
}
