"use client";

import { useEffect } from "react";
import { SpilledPouch } from "@/components/brand/spilled-pouch";
import { PageMessage } from "@/components/layout/page-message";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { routes } from "@/lib/routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";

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
          <Button
            href={buildWhatsAppUrl(env.NEXT_PUBLIC_WHATSAPP_NUMBER)}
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
        Please try again. If it keeps happening, message us and we will help.
      </p>
    </PageMessage>
  );
}
