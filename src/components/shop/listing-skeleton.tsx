import { LoadingStatus } from "@/components/layout/loading-status";
import { ProductGrid } from "@/components/product/product-grid";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { listingTone } from "./listing-tone";

/**
 * A category or collection before it arrives: the header band, then a row
 * of product cards. Shown on a client navigation while the (static) page
 * loads; direct visits get the full page, already rendered. The band takes
 * the first listing's ground, as the real one can't be known yet.
 */
export function ListingSkeleton({ label }: { label: string }) {
  return (
    <LoadingStatus label={label}>
      <Section as="div" tone={listingTone(0)} className="pt-4">
        <Container>
          <SkeletonLine text="text-small" className="w-40 bg-cream/15" />
          <div className="space-y-4 py-6 sm:pb-12 lg:pb-20">
            <SkeletonLine text="text-small" className="w-24 bg-cream/15" />
            <SkeletonLine
              text="text-display max-sm:text-h1"
              className="w-2/3 bg-cream/15"
            />
            <SkeletonLine className="w-full max-w-prose bg-cream/15" />
          </div>
        </Container>
      </Section>
      <Section tone="cream" space="end">
        <Container>
          <ProductGrid>
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="space-y-3">
                <Skeleton block className="aspect-4/5" />
                <SkeletonLine className="w-3/4" />
                <SkeletonLine text="text-small" className="w-1/3" />
              </li>
            ))}
          </ProductGrid>
        </Container>
      </Section>
    </LoadingStatus>
  );
}
