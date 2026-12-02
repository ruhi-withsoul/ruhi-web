import type { Metadata } from "next";
import { CollectionGrid } from "@/components/collection/collection-grid";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { EmptyState } from "@/components/shop/empty-state";
import { ListingHeader } from "@/components/shop/listing-header";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getCollections } from "@/lib/cms";
import { resolveSeo, seoMetadata } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";

const DESCRIPTION = "Gathered with care, for the moments that matter.";

export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo } = await getSite();
  return seoMetadata(
    resolveSeo(
      {
        title: "Collections",
        description: DESCRIPTION,
        ogImage: null,
        noindex: false,
      },
      defaultSeo,
    ),
    routes.collections,
  );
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
        eyebrow="Collections"
        heading="For the moments that matter"
        description={DESCRIPTION}
        // The jasmine: the first two plants are on the tiles below.
        index={2}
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
