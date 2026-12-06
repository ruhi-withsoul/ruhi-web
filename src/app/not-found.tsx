import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/layout/not-found-message";
import { SiteChrome } from "@/components/layout/site-chrome";

export const metadata: Metadata = { title: "Page not found" };

/**
 * URLs that match no route render here, under the root layout only, so it
 * brings the shop's header and footer itself. notFound() from a shop page
 * lands in (site)/not-found instead, already inside that frame.
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundMessage />
    </SiteChrome>
  );
}
