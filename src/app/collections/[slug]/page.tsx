import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/layout/coming-soon";
import { getAllCollectionSlugs, getCollectionBySlug } from "@/lib/cms";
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
  const collection = await getCollectionBySlug((await params).slug);
  return collection ? { title: collection.title } : {};
}

export default async function CollectionPage({
  params,
}: PageProps<"/collections/[slug]">) {
  const collection = await getCollectionBySlug((await params).slug);
  if (!collection) notFound();
  return (
    <ComingSoon eyebrow="Collection" heading={collection.title}>
      {collection.description && <p>{collection.description}</p>}
      <p>We are making this page with care. It will be ready soon.</p>
    </ComingSoon>
  );
}
