"use client";

import { useEffect } from "react";
import { SpilledPouch } from "@/components/brand/spilled-pouch";
import { PageMessage } from "@/components/layout/page-message";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { routes } from "@/lib/routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

/**
 * Shown when a page fails to render (header and footer stay). Client-side,
 * so it can't read Site settings: WhatsApp uses the number from env.
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageMessage
      illustration={<SpilledPouch />}
      eyebrow="Something went wrong"
      heading="Sorry, this page didn’t load"
      actions={
        <>
          <Button onClick={() => retry()}>Try again</Button>
          <Button href={routes.shop} variant="secondary">
            Visit the shop
          </Button>
          <WhatsAppButton
            href={buildWhatsAppUrl(env.NEXT_PUBLIC_WHATSAPP_NUMBER)}
            variant="secondary"
          />
        </>
      }
    >
      <p>
        Please try again. If it keeps happening, message us and we will help.
      </p>
    </PageMessage>
  );
}
