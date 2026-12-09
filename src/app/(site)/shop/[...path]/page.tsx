import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { categoryIndex } from "@/components/shop/category-options";
import { CategorySelect } from "@/components/shop/category-select";
import { ListingHeader } from "@/components/shop/listing-header";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { SortedProducts } from "@/components/shop/sorted-products";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import {
  getAllCategoryPaths,
  getCategoryByPath,
  getCategoryTrail,
  getCategoryTree,
} from "@/lib/cms";
import { shopCrumbs } from "@/lib/breadcrumbs";
import { entityMetadata } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { PLACEHOLDER_SLUG, atLeastOne } from "@/lib/static-params";

/**
 * Unlisted paths (new in the CMS since the build) wait for the full render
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
  const [category, site] = await Promise.all([
    getCategoryByPath((await params).path),
    getSite(),
  ]);
  if (!category) return {};
  return entityMetadata(
    {
      name: category.name,
      description: category.description,
      image: category.image,
      seo: null,
      path: routes.category(category.path),
      shareImage: routes.categoryShareImage(category.path),
    },
    site.defaultSeo,
  );
}

/** One category, with every product in it and in the categories below it. */
export default function CategoryPage({ params }: PageProps<"/shop/[...path]">) {
  // The URL is read inside <Suspense>, so the App Shell (one per route) has
  // something to show at once on a click instead of waiting for the server.
  return (
    <Suspense
      fallback={<ListingSkeleton label="Loading the category…" toolbar />}
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({
  params,
}: {
  params: PageProps<"/shop/[...path]">["params"];
}) {
  const { path } = await params;
  const [category, trail, tree, site] = await Promise.all([
    getCategoryByPath(path),
    getCategoryTrail(path),
    getCategoryTree(),
    getSite(),
  ]);
  if (!category || !trail) notFound();

  return (
    <>
      <ListingHeader
        before={<Breadcrumbs crumbs={shopCrumbs(trail)} />}
        eyebrow={category.parent?.name ?? "Shop"}
        heading={category.name}
        description={category.description}
        index={categoryIndex(tree, category.path)}
      />
      <Section tone="cream" space="end">
        <Container>
          <SortedProducts
            query={{ categoryPath: category.path, includeDescendants: true }}
            whatsappNumber={site.whatsappNumber}
            filter={<CategorySelect tree={tree} currentPath={category.path} />}
          />
        </Container>
      </Section>
    </>
  );
}
