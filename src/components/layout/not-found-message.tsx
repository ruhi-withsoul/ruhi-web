import { OpenDoorway } from "@/components/brand/open-doorway";
import { Button } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { PageMessage } from "./page-message";

/** The 404 message, without the shop's frame (the caller decides that). */
export async function NotFoundMessage() {
  const site = await getSite();
  return (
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
  );
}
