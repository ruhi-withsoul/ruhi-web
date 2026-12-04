import type { Metadata } from "next";
import { CollectionGrid } from "@/components/collection/collection-grid";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { EmptyState } from "@/components/shop/empty-state";
import { ListingHeader } from "@/components/shop/listing-header";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getCollections } from "@/lib/cms";
import { listingPages } from "@/lib/listing-pages";
import { entityMetadata, withShareImage } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";

const page = listingPages.collections;

export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo } = await getSite();
  const metadata = entityMetadata(
    {
      name: page.title,
      description: page.description,
      image: null,
      seo: null,
      path: routes.collections,
    },
    defaultSeo,
  );
  return withShareImage(metadata, {
    url: routes.collectionsShareImage,
    alt: `Ruhi: ${page.heading}`,
  });
}

/** Every collection, as tiles. */
export default async function CollectionsPage() {
  const [collections, site] = await Promise.all([getCollections(), getSite()]);
  return (
    <>
      <ListingHeader
        before={
          <Breadcrumbs
            crumbs={[
              { name: "Home", href: routes.home },
              { name: "Collections", href: routes.collections },
            ]}
          />
        }
        eyebrow={page.title}
        heading={page.heading}
        description={page.description}
        index={page.index}
      />
      <Section tone="cream" className="pt-12 pb-20 sm:pt-16 sm:pb-28">
        <Container>
          {collections.length > 0 ? (
            <CollectionGrid collections={collections} headingLevel="h2" />
          ) : (
            <EmptyState whatsappNumber={site.whatsappNumber} />
          )}
        </Container>
      </Section>
    </>
  );
}
