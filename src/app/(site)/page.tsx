import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";
import { withIllustrations } from "@/components/sections/illustrated-pages";
import {
  SectionRenderer,
  sectionsHaveH1,
} from "@/components/sections/section-renderer";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { getPage } from "@/lib/cms";
import {
  organizationJsonLd,
  resolveSeo,
  seoMetadata,
  websiteJsonLd,
  withBrandShareImage,
} from "@/lib/metadata";
import { HOME_SLUG, routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { EnquiryBanner } from "@/features/enquiry/enquiry-banner";

/*
 * "/" is the CMS page with slug "home". Static: every read is 'use cache'
 * and tagged, so publishing in Contentful (webhook → /api/revalidate)
 * refreshes it. A section → `page`; a product → `products`; a collection
 * → `collection`; site settings → `site-settings`; an image → `cms`.
 */

export async function generateMetadata(): Promise<Metadata> {
  const [page, site] = await Promise.all([getPage(HOME_SLUG), getSite()]);
  const seo = resolveSeo(page?.seo ?? null, site.defaultSeo);
  // Home is the brand itself: no "· Ruhi" suffix.
  return withBrandShareImage({
    ...seoMetadata(seo, routes.home),
    title: { absolute: seo.title },
  });
}

export default async function HomePage() {
  const [page, site] = await Promise.all([getPage(HOME_SLUG), getSite()]);
  const jsonLd = (
    <>
      <JsonLd data={websiteJsonLd(siteConfig.url)} />
      <JsonLd
        data={organizationJsonLd({
          siteUrl: siteConfig.url,
          instagramUrl: site.instagramUrl,
          email: site.contactEmail,
        })}
      />
    </>
  );

  // No published home page yet (e.g. a fresh space): a calm placeholder.
  if (!page || page.sections.length === 0) {
    return (
      <>
        {jsonLd}
        <ComingSoon
          eyebrow="Coming soon"
          heading={site.tagline}
          actions={<WhatsAppButton href={site.whatsappUrl} />}
        >
          <p>{siteConfig.description}</p>
          <p>Until then, message us and we will help you choose.</p>
        </ComingSoon>
      </>
    );
  }

  const sections = withIllustrations(page.slug, page.sections);

  return (
    <>
      {jsonLd}
      {/* The hero's heading is the page's h1; without a hero, name the page. */}
      {!sectionsHaveH1(sections) && <h1 className="sr-only">{page.title}</h1>}
      <SectionRenderer
        sections={sections}
        context={{ whatsappNumber: site.whatsappNumber, slug: page.slug }}
      />
      <EnquiryBanner
        place="home"
        tone={sections.at(-1)?.tone === "maroon" ? "blush" : "maroon"}
      />
    </>
  );
}
