import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/layout/coming-soon";
import { getAllProductSlugs, getProductBySlug } from "@/lib/cms";
import { PLACEHOLDER_SLUG, atLeastOne } from "@/lib/static-params";

/**
 * Unlisted slugs (new in the CMS since the build) wait for the full render
 * instead of getting the App Shell first, so notFound() sends a real 404.
 * Every read here is 'use cache', so the page stays static.
 */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return atLeastOne(
    slugs.map((slug) => ({ slug })),
    { slug: PLACEHOLDER_SLUG },
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  return product ? { title: product.name } : {};
}

/** One product. The full page (gallery, options, add to cart) is Phase 5. */
export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  return (
    <ComingSoon eyebrow={product.category.name} heading={product.name}>
      {product.shortDescription && <p>{product.shortDescription}</p>}
      <p>We are making this page with care. It will be ready soon.</p>
    </ComingSoon>
  );
}
