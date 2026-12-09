import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { brandColors } from "@/config/brand-assets";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { NavigationLoader } from "@/features/navigation/navigation-loader";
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

/**
 * The document only. The shop's header and footer live in (site)/layout;
 * /admin has its own frame.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={siteConfig.locale} className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        {children}
        {/* Reads the URL in the browser; nothing to show until a click. */}
        <Suspense fallback={null}>
          <NavigationLoader />
        </Suspense>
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
