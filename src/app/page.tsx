import { ComingSoon } from "@/components/layout/coming-soon";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getSite } from "@/lib/site";

/** "/" is the CMS page with slug "home". Its sections render in Phase 4. */
export default async function HomePage() {
  const site = await getSite();
  return (
    <ComingSoon
      eyebrow="Coming soon"
      heading={site.tagline}
      actions={
        <Button
          href={site.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Message us on WhatsApp
        </Button>
      }
    >
      <p>{siteConfig.description}</p>
      <p>Until then, message us and we will help you choose.</p>
    </ComingSoon>
  );
}
