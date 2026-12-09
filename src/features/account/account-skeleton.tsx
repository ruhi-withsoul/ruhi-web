import { LoadingStatus } from "@/components/layout/loading-status";
import { Card } from "@/components/ui/card";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { accountLayoutClassName as layout } from "./account-layout";

/**
 * /account while the session and orders load: greeting and sign-out, a
 * group of order cards, and the saved-details card beside them. Built from
 * the page's own layout classes, so the swap doesn't shift it.
 */
export function AccountSkeleton() {
  return (
    <LoadingStatus label="Loading your account…">
      <div className={layout.page}>
        <div className={layout.header}>
          <div className={layout.intro}>
            <SkeletonLine text={eyebrowClassName} className="w-32" />
            <SkeletonLine text="text-h1" className="w-72 max-w-full" />
            <SkeletonLine className="w-64 max-w-full" />
          </div>
          <div className={layout.actions}>
            <Skeleton block className="h-11 w-32" />
          </div>
        </div>

        <div className={layout.columns}>
          <div className={layout.orders}>
            <div className={layout.ordersHeading}>
              <SkeletonLine text="text-h3" className="w-40" />
              <SkeletonLine text="text-small" className="w-16" />
            </div>
            <div className="space-y-4">
              <SkeletonLine text={eyebrowClassName} className="w-28" />
              <ul className={layout.orderGrid}>
                {[0, 1].map((i) => (
                  <Card as="li" key={i} className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <SkeletonLine text="text-h4" className="w-32" />
                      <Skeleton block className="h-8 w-24 rounded-full" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-small">
                      {[0, 1].map((j) => (
                        <div key={j}>
                          <SkeletonLine
                            text={eyebrowClassName}
                            className="w-16"
                          />
                          <SkeletonLine className="w-20" />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <SkeletonLine className="w-4/5" />
                      <SkeletonLine className="w-2/3" />
                    </div>
                    <div className="mt-auto border-t border-(--rule) pt-3">
                      <SkeletonLine className="w-full" />
                    </div>
                  </Card>
                ))}
              </ul>
            </div>
          </div>

          <Card className={layout.details}>
            <div className={layout.detailsIntro}>
              <SkeletonLine text="text-h3" className="w-40" />
              <SkeletonLine className="w-64 max-w-full" />
            </div>
            <div className="space-y-6">
              <FieldSkeleton />
              <div className={layout.detailsRow}>
                <FieldSkeleton />
                <FieldSkeleton inputClassName="max-w-48 sm:max-w-none" />
              </div>
              <Skeleton block className="h-11 w-full sm:w-36" />
            </div>
          </Card>
        </div>
      </div>
    </LoadingStatus>
  );
}
