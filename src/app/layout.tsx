import type { Metadata, Viewport } from "next";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SkipLink } from "@/components/layout/skip-link";
import { brandColors } from "@/config/brand-assets";
import { siteConfig } from "@/config/site";
import { getSite } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

/** Site-wide defaults from Site settings › Default SEO, falling back to config. */
export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo: seo } = await getSite();
  const title = seo?.title ?? `${siteConfig.name} — ${siteConfig.tagline}`;
  const description = seo?.description ?? siteConfig.description;
  const image = seo?.ogImage;
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: `%s · ${siteConfig.name}` },
    description,
    openGraph: {
      siteName: siteConfig.name,
      locale: siteConfig.locale.replace("-", "_"),
      type: "website",
      title,
      description,
      ...(image && {
        images: [
          {
            url: image.url,
            width: image.width,
            height: image.height,
            alt: image.alt,
          },
        ],
      }),
    },
    ...(seo?.noindex && { robots: { index: false, follow: false } }),
  };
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
        {/* Without JS, Reveal content would stay at opacity 0. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
