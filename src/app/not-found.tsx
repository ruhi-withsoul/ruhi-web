import type { Metadata } from "next";
import { OpenDoorway } from "@/components/brand/open-doorway";
import { PageMessage } from "@/components/layout/page-message";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Renders under the root layout only (above the (site) group), so it brings
 * the shop's header and footer itself.
 */
export default async function NotFound() {
  const site = await getSite();
  return (
    <SiteChrome>
      <PageMessage
        illustration={<OpenDoorway />}
        eyebrow="Page not found"
        heading="We couldn’t find that page"
        actions={
          <>
            <Button href={routes.shop}>Visit the shop</Button>
            <WhatsAppButton href={site.whatsappUrl} variant="secondary" />
          </>
        }
      >
        <p>
          The link may be old, or the page may have moved. Let us help you find
          your way.
        </p>
      </PageMessage>
    </SiteChrome>
  );
}
