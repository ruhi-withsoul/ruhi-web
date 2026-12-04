import type { Metadata } from "next";
import { OpenDoorway } from "@/components/brand/open-doorway";
import { PageMessage } from "@/components/layout/page-message";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found" };

export default async function NotFound() {
  const site = await getSite();
  return (
    <PageMessage
      illustration={<OpenDoorway />}
      eyebrow="Page not found"
      heading="We couldn’t find that page"
      actions={
        <>
          <Button href={routes.shop}>Visit the shop</Button>
          <Button
            href={site.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
          >
            Message us on WhatsApp
          </Button>
        </>
      }
    >
      <p>
        The link may be old, or the page may have moved. Let us help you find
        your way.
      </p>
    </PageMessage>
  );
}
