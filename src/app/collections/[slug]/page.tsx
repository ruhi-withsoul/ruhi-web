import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { ListingHeader } from "@/components/shop/listing-header";
import { ProductListing } from "@/components/shop/product-listing";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getAllCollectionSlugs, getCollectionBySlug } from "@/lib/cms";
import { entityMetadata, withShareImage } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { PLACEHOLDER_SLUG, atLeastOne } from "@/lib/static-params";

/**
 * Unlisted slugs (new in the CMS since the build) wait for the full render
 * instead of getting the App Shell first, so notFound() sends a real 404.
 * Every read here is 'use cache', so the page stays static.
 */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const slugs = await getAllCollectionSlugs();
  return atLeastOne(
    slugs.map((slug) => ({ slug })),
    { slug: PLACEHOLDER_SLUG },
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const [collection, site] = await Promise.all([
    getCollectionBySlug((await params).slug),
    getSite(),
  ]);
  if (!collection) return {};
  const metadata = entityMetadata(
    {
      name: collection.title,
      description: collection.description,
      image: collection.heroImage,
      seo: collection.seo,
      path: routes.collection(collection.slug),
    },
    site.defaultSeo,
  );
  return withShareImage(metadata, {
    url: routes.collectionShareImage(collection.slug),
    alt: `${collection.title} at Ruhi`,
  });
}

/**
 * A collection: its header, then its products in the order the editor
 * set. No sorting: the order is the point. (Pagination: see the TODO in
 * SortedProducts; a collection would page the same way past 24.)
 */
export default async function CollectionPage({
  params,
}: PageProps<"/collections/[slug]">) {
  const [collection, site] = await Promise.all([
    getCollectionBySlug((await params).slug),
    getSite(),
  ]);
  if (!collection) notFound();

  return (
    <Section tone="cream" className="pt-4 pb-20 sm:pb-28">
      <Container>
        <ListingHeader
          before={
            <Breadcrumbs
              crumbs={[
                { name: "Home", href: routes.home },
                { name: "Collections", href: routes.collections },
                {
                  name: collection.title,
                  href: routes.collection(collection.slug),
                },
              ]}
            />
          }
          eyebrow="Collection"
          heading={collection.title}
          description={collection.description}
          image={collection.heroImage}
        />
        <ProductListing
          products={collection.products}
          whatsappNumber={site.whatsappNumber}
          className="mt-12"
        />
      </Container>
    </Section>
  );
}
