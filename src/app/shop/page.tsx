import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { CategoryPills } from "@/components/shop/category-pills";
import { ListingHeader } from "@/components/shop/listing-header";
import { SortedProducts } from "@/components/shop/sorted-products";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getCategoryTree } from "@/lib/cms";
import { shopCrumbs } from "@/lib/breadcrumbs";
import { resolveSeo, seoMetadata } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";

const HEADING = "Everything we make";
const DESCRIPTION =
  "Thoughtful things, made with care, for the people you love.";

export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo } = await getSite();
  return seoMetadata(
    resolveSeo(
      {
        title: "Shop",
        description: DESCRIPTION,
        ogImage: null,
        noindex: false,
      },
      defaultSeo,
    ),
    // ?sort= views are the same page: one canonical.
    routes.shop,
  );
}

/**
 * Every product, sortable. Static: ?sort= is applied in the browser
 * (see SortedProducts).
 */
export default async function ShopPage() {
  const [tree, site] = await Promise.all([getCategoryTree(), getSite()]);
  return (
    <Section tone="cream" className="pt-4 pb-20 sm:pb-28">
      <Container>
        <ListingHeader
          before={<Breadcrumbs crumbs={shopCrumbs([])} />}
          eyebrow="Shop"
          heading={HEADING}
          description={DESCRIPTION}
        />
        <CategoryPills tree={tree} className="mt-8" />
        <SortedProducts query={{}} whatsappNumber={site.whatsappNumber} />
      </Container>
    </Section>
  );
}
