import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SkipLink } from "@/components/layout/skip-link";
import { brandColors } from "@/config/brand-assets";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { resolveSeo, seoMetadata, withBrandShareImage } from "@/lib/metadata";
import { getSite } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

/** Site-wide defaults from Site settings › Default SEO, falling back to config. */
export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo } = await getSite();
  const seo = resolveSeo(null, defaultSeo);
  // The brand card by default; pages with a card of their own replace it.
  return withBrandShareImage({
    metadataBase: new URL(siteConfig.url),
    ...seoMetadata(seo),
    title: { default: seo.title, template: `%s · ${siteConfig.name}` },
  });
}

export const viewport: Viewport = {
  themeColor: brandColors.cream,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const site = await getSite();
  return (
    <html lang={siteConfig.locale} className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        {site.announcement && (
          <AnnouncementBar announcement={site.announcement} />
        )}
        <Header site={site} />
        {/* tabIndex lets the skip link move focus here, not just scroll. */}
        <main id="content" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer site={site} />
        {/* Cookieless page views and Core Web Vitals; custom events go
            through @/lib/analytics. Only on Vercel, which serves their
            scripts (/_vercel/…); elsewhere they would 404. */}
        {env.VERCEL_ENV && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
        {/* Without JS, Reveal content would stay at opacity 0. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
