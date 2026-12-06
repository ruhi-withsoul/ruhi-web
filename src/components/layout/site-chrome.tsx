import type { ReactNode } from "react";
import { getSite } from "@/lib/site";
import { AnnouncementBar } from "./announcement-bar";
import { Footer } from "./footer";
import { Header } from "./header";
import { SkipLink } from "./skip-link";

/**
 * The shop's frame: skip link, announcement, header, <main>, footer. Used by
 * the (site) layout and by the root not-found page (unmatched URLs), which renders above
 * every layout but the root one. /admin has its own frame.
 */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const site = await getSite();
  return (
    <>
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
    </>
  );
}
