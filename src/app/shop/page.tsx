import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { CategorySelect } from "@/components/shop/category-select";
import { ListingHeader } from "@/components/shop/listing-header";
import { SortedProducts } from "@/components/shop/sorted-products";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getCategoryTree } from "@/lib/cms";
import { shopCrumbs } from "@/lib/breadcrumbs";
import { listingPages } from "@/lib/listing-pages";
import { entityMetadata, withShareImage } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";

const page = listingPages.shop;

export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo } = await getSite();
  const metadata = entityMetadata(
    {
      name: page.title,
      description: page.description,
      image: null,
      seo: null,
      // ?sort= views are the same page: one canonical.
      path: routes.shop,
    },
    defaultSeo,
  );
  return withShareImage(metadata, {
    url: routes.shopShareImage,
    alt: `Ruhi: ${page.heading}`,
  });
}

/**
 * Every product, sortable. Static: ?sort= is applied in the browser
 * (see SortedProducts).
 */
export default async function ShopPage() {
  const [tree, site] = await Promise.all([getCategoryTree(), getSite()]);
  return (
    <>
      <ListingHeader
        before={<Breadcrumbs crumbs={shopCrumbs([])} />}
        eyebrow={page.title}
        heading={page.heading}
        description={page.description}
        index={page.index}
      />
      <Section tone="cream" className="pb-20 sm:pb-28">
        <Container>
          <SortedProducts
            query={{}}
            whatsappNumber={site.whatsappNumber}
            filter={<CategorySelect tree={tree} />}
          />
        </Container>
      </Section>
    </>
  );
}
