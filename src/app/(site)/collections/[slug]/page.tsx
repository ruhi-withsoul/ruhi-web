import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { ListingHeader } from "@/components/shop/listing-header";
import { EnquiryBanner } from "@/features/enquiry/enquiry-banner";
import { isMadeInQuantity } from "@/lib/enquiry-options";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ProductListing } from "@/components/shop/product-listing";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import {
  getAllCollectionSlugs,
  getCollectionBySlug,
  getCollections,
} from "@/lib/cms";
import { collectionCrumbs } from "@/lib/breadcrumbs";
import { entityMetadata } from "@/lib/metadata";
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
  return entityMetadata(
    {
      name: collection.title,
      description: collection.description,
      image: collection.heroImage,
      seo: collection.seo,
      path: routes.collection(collection.slug),
      shareImage: routes.collectionShareImage(collection.slug),
    },
    site.defaultSeo,
  );
}

/**
 * A collection: its header, then its products in the order the editor
 * set. No sorting: the order is the point. (Pagination: see the TODO in
 * SortedProducts; a collection would page the same way past 24.)
 */
export default function CollectionPage({
  params,
}: PageProps<"/collections/[slug]">) {
  // The URL is read inside <Suspense>, so the App Shell (one per route) has
  // something to show at once on a click instead of waiting for the server.
  return (
    <Suspense fallback={<ListingSkeleton label="Loading the collection…" />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({
  params,
}: {
  params: PageProps<"/collections/[slug]">["params"];
}) {
  const { slug } = await params;
  const [collection, collections, site] = await Promise.all([
    getCollectionBySlug(slug),
    getCollections(),
    getSite(),
  ]);
  if (!collection) notFound();
  const index = collections.findIndex((c) => c.slug === slug);

  return (
    <>
      <ListingHeader
        before={<Breadcrumbs crumbs={collectionCrumbs(collection)} />}
        eyebrow="Collection"
        heading={collection.title}
        description={collection.description}
        // Not listed yet (a cache a moment behind): the first look.
        index={Math.max(0, index)}
      />
      <Section tone="cream" space="after-header">
        <Container>
          <ProductListing
            products={collection.products}
            whatsappNumber={site.whatsappNumber}
          />
        </Container>
      </Section>
      {collection.products.some(isMadeInQuantity) && (
        <EnquiryBanner place="listing" />
      )}
    </>
  );
}
