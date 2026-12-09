import { LoadingStatus } from "@/components/layout/loading-status";
import { BreadcrumbsSkeleton } from "@/components/shop/breadcrumbs-skeleton";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { cn } from "@/lib/utils/cn";
import {
  productGridClassName,
  productPhotoColumnClassName,
  productSectionClassName,
} from "./product-layout";

/**
 * A product page before its product arrives: breadcrumbs, the photo, name,
 * price and order button, in the page's own grid. Shown on a client
 * navigation while the (static) product loads; direct visits get the full
 * page, already rendered. At least a screen tall, as the page always is,
 * so the footer doesn't show on a big screen and then drop away.
 */
export function ProductSkeleton() {
  return (
    <Section
      tone="cream"
      className={cn(productSectionClassName, "min-h-(--first-screen)")}
    >
      <Container>
        <LoadingStatus label="Loading the product…">
          <BreadcrumbsSkeleton />
          {/* With the product's name the trail runs to a second line on phones. */}
          <SkeletonLine text="text-small sm:hidden" className="w-32" />
          <div className={productGridClassName}>
            <div className={productPhotoColumnClassName}>
              <Skeleton block className="aspect-4/5 w-full" />
            </div>
            <div className="max-w-2xl space-y-6">
              <SkeletonLine text="text-h2" className="w-3/4" />
              <SkeletonLine text="text-h4" className="w-24" />
              <SkeletonLine className="w-full" />
              <Skeleton block className="h-11 w-full sm:w-64" />
            </div>
          </div>
        </LoadingStatus>
      </Container>
    </Section>
  );
}
