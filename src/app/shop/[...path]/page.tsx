import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/layout/coming-soon";
import { getAllCategoryPaths, getCategoryByPath } from "@/lib/cms";
import { PLACEHOLDER_SLUG, atLeastOne } from "@/lib/static-params";

/**
 * Unlisted slugs (new in the CMS since the build) wait for the full render
 * instead of getting the App Shell first, so notFound() sends a real 404.
 * Every read here is 'use cache', so the page stays static.
 */
export const ensureStatic = "navigation";

/** A category at any depth, e.g. /shop/gifting/thank-you-pouches. */
export async function generateStaticParams() {
  const paths = await getAllCategoryPaths();
  return atLeastOne(
    paths.map((path) => ({ path })),
    { path: [PLACEHOLDER_SLUG] },
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[...path]">): Promise<Metadata> {
  const category = await getCategoryByPath((await params).path);
  return category ? { title: category.name } : {};
}

export default async function CategoryPage({
  params,
}: PageProps<"/shop/[...path]">) {
  const category = await getCategoryByPath((await params).path);
  if (!category) notFound();
  return (
    <ComingSoon
      eyebrow={category.parent?.name ?? "Shop"}
      heading={category.name}
    >
      {category.description && <p>{category.description}</p>}
      <p>We are making this page with care. It will be ready soon.</p>
    </ComingSoon>
  );
}
