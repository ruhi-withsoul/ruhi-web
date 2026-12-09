import { LoadingStatus } from "@/components/layout/loading-status";
import { ProductCardSkeleton } from "@/components/product/product-card-skeleton";
import { ProductGrid } from "@/components/product/product-grid";
import { Container } from "@/components/ui/container";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { headingClassName } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { BreadcrumbsSkeleton } from "./breadcrumbs-skeleton";
import { listingHeaderClassName as layout } from "./listing-layout";
import { ListingToolbar } from "./listing-toolbar";
import { listingTone } from "./listing-tone";

/** Lines on the header band's dark ground. */
const ON_DARK = "bg-cream/15";

/**
 * A category or collection before it arrives, in the real page's layout:
 * the header band (with room for its plant), the category and sort
 * controls on a category, then a row of product cards. Shown on a client
 * navigation while the (static) page loads; direct visits get the full
 * page, already rendered. The band takes the first listing's ground, as
 * the real one can't be known yet.
 */
export function ListingSkeleton({
  label,
  toolbar = false,
}: {
  label: string;
  /** A category's filter and sort controls above the grid. */
  toolbar?: boolean;
}) {
  return (
    <LoadingStatus label={label}>
      <Section as="div" tone={listingTone(0)} className="pt-4">
        <Container>
          <BreadcrumbsSkeleton className={ON_DARK} />
          <div className={layout.grid}>
            <div className={layout.text}>
              <SkeletonLine
                text={`${eyebrowClassName} ${layout.eyebrow}`}
                className={`w-24 ${ON_DARK}`}
              />
              <SkeletonLine
                text={headingClassName("display", layout.heading)}
                className={`w-2/3 ${ON_DARK}`}
              />
              <div className={layout.description}>
                <SkeletonLine className={`w-full ${ON_DARK}`} />
                <SkeletonLine className={`w-1/2 ${ON_DARK}`} />
              </div>
            </div>
            {/* The plant draws itself in when the page arrives. */}
            <div className={layout.plant} />
          </div>
        </Container>
      </Section>
      <Section tone="cream" space={toolbar ? "end" : "after-header"}>
        <Container>
          {toolbar && (
            <ListingToolbar>
              <FieldSkeleton inputClassName="text-small" />
              <FieldSkeleton
                inputClassName="text-small"
                className="sm:ml-auto"
              />
            </ListingToolbar>
          )}
          <ProductGrid className={toolbar ? "mt-8" : undefined}>
            {[0, 1, 2, 3].map((i) => (
              <li key={i}>
                <ProductCardSkeleton />
              </li>
            ))}
          </ProductGrid>
        </Container>
      </Section>
    </LoadingStatus>
  );
}
