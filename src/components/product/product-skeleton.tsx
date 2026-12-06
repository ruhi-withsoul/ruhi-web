import { LoadingStatus } from "@/components/layout/loading-status";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import {
  productGridClassName,
  productPhotoColumnClassName,
  productSectionClassName,
} from "./product-layout";

/**
 * A product page before its product arrives: breadcrumbs, the photo, name,
 * price and order button, in the page's own grid. Shown on a client
 * navigation while the (static) product loads; direct visits get the full
 * page, already rendered.
 */
export function ProductSkeleton() {
  return (
    <Section tone="cream" className={productSectionClassName}>
      <Container>
        <LoadingStatus label="Loading the product…">
          <SkeletonLine text="text-small" className="w-48" />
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
