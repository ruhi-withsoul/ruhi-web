import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ComingSoon } from "@/components/layout/coming-soon";
import { getAllPageSlugs, getPage } from "@/lib/cms";
import { entityMetadata } from "@/lib/metadata";
import { HOME_SLUG, routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { PLACEHOLDER_SLUG, atLeastOne } from "@/lib/static-params";

/**
 * Unlisted slugs (new in the CMS since the build) wait for the full render
 * instead of getting the App Shell first, so notFound() sends a real 404.
 * Every read here is 'use cache', so the page stays static.
 */
export const ensureStatic = "navigation";

/** CMS pages other than home, e.g. /our-story, /contact. */
export async function generateStaticParams() {
  const slugs = await getAllPageSlugs();
  return atLeastOne(
    slugs.filter((slug) => slug !== HOME_SLUG).map((slug) => ({ slug })),
    { slug: PLACEHOLDER_SLUG },
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[slug]">): Promise<Metadata> {
  const [page, site] = await Promise.all([
    getPage((await params).slug),
    getSite(),
  ]);
  if (!page) return {};
  return entityMetadata(
    {
      name: page.title,
      description: null,
      image: null,
      seo: page.seo,
      path: routes.page(page.slug),
    },
    site.defaultSeo,
  );
}

export default async function CmsPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  // The home page lives at "/" only.
  if (slug === HOME_SLUG) permanentRedirect(routes.home);
  const page = await getPage(slug);
  if (!page) notFound();
  return <ComingSoon heading={page.title} />;
}
