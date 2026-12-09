import { LoadingStatus } from "@/components/layout/loading-status";
import { Card } from "@/components/ui/card";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { teamLayoutClassName as layout } from "./team-layout";

/**
 * /admin/team while the session and team load, as an owner sees it (the
 * one who manages it): intro, the people, and the invite and roles cards
 * beside them. Built from TeamView's own layout classes.
 */
export function TeamSkeleton() {
  return (
    <LoadingStatus label="Loading the team…">
      <div className={layout.page}>
        <div className={layout.intro}>
          <SkeletonLine text={eyebrowClassName} className="w-16" />
          <SkeletonLine text="text-h2" className="w-80 max-w-full" />
          <div>
            <SkeletonLine className="w-full" />
            <SkeletonLine className="w-1/2" />
          </div>
        </div>

        <div className={layout.columns}>
          <div className={layout.people}>
            <div className="space-y-3">
              <SkeletonLine text="text-h4" className="w-40" />
              {/* Rows: initial, name and role, email and since when. */}
              <ul className={layout.list}>
                {[0, 1, 2].map((i) => (
                  <li key={i} className={layout.row}>
                    <Skeleton block className={layout.avatar} />
                    <div className="min-w-0 flex-1">
                      {/* As tall as the role pill beside the name. */}
                      <SkeletonLine text="min-h-8" className="w-40" />
                      <SkeletonLine
                        text="text-small"
                        className="w-64 max-w-full"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className={layout.aside}>
            <Card className={layout.card}>
              <SkeletonLine text="text-h4" className="w-44" />
              <div className={layout.steps}>
                {[0, 1, 2].map((i) => (
                  <SkeletonLine key={i} className="w-full" />
                ))}
              </div>
              <div className="space-y-4">
                <div className="space-y-4">
                  <FieldSkeleton />
                  <FieldSkeleton />
                </div>
                <Skeleton block className="h-11 w-full" />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </LoadingStatus>
  );
}
