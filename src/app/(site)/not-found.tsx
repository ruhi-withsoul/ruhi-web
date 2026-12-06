import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/layout/not-found-message";

export const metadata: Metadata = { title: "Page not found" };

/**
 * notFound() from a shop page (unknown product, category, page…). The
 * (site) layout already draws the header and footer; the root not-found
 * adds them for URLs that match no route.
 */
export default function SiteNotFound() {
  return <NotFoundMessage />;
}
