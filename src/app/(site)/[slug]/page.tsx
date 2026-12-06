import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { ComingSoon } from "@/components/layout/coming-soon";
import { withIllustrations } from "@/components/sections/illustrated-pages";
import {
  SectionRenderer,
  sectionsHaveH1,
} from "@/components/sections/section-renderer";
import { getAllPageSlugs, getPage } from "@/lib/cms";
import { entityMetadata, withBrandShareImage } from "@/lib/metadata";
import { HOME_SLUG, routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { PLACEHOLDER_SLUG, atLeastOne } from "@/lib/static-params";

/**
 * Unlisted slugs (new in the CMS since the build) wait for the full render
 * instead of getting the App Shell first, so notFound() sends a real 404.
 * Every read here is 'use cache', so the page stays static.
 */
export const ensureStatic = "navigation";

/** CMS pages other than home, e.g. /our-story, /contact, /privacy. */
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
  const metadata = entityMetadata(
    {
      name: page.title,
      description: null,
      image: null,
      seo: page.seo,
      path: routes.page(page.slug),
    },
    site.defaultSeo,
  );
  // The page's own share image if it has one, else the brand card.
  return page.seo?.ogImage ? metadata : withBrandShareImage(metadata);
}

export default function CmsPage({ params }: PageProps<"/[slug]">) {
  // The URL is read inside <Suspense>, so the App Shell (one per route) has
  // something to show at once on a click instead of waiting for the server.
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CmsContent params={params} />
    </Suspense>
  );
}

async function CmsContent({
  params,
}: {
  params: PageProps<"/[slug]">["params"];
}) {
  const { slug } = await params;
  // The home page lives at "/" only.
  if (slug === HOME_SLUG) permanentRedirect(routes.home);
  const [page, site] = await Promise.all([getPage(slug), getSite()]);
  if (!page) notFound();
  if (page.sections.length === 0) return <ComingSoon heading={page.title} />;
  const sections = withIllustrations(page.slug, page.sections);
  return (
    <>
      {!sectionsHaveH1(sections) && <h1 className="sr-only">{page.title}</h1>}
      <SectionRenderer
        sections={sections}
        context={{
          whatsappNumber: site.whatsappNumber,
          contactEmail: site.contactEmail,
          slug: page.slug,
        }}
      />
    </>
  );
}
