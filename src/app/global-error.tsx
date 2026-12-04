"use client";

import { useEffect } from "react";
import { Logo } from "@/components/brand/logo";
import { SpilledPouch } from "@/components/brand/spilled-pouch";
import { PageMessage } from "@/components/layout/page-message";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { routes } from "@/lib/routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * Shown only when the root layout itself fails, so it replaces the whole
 * document: no header or footer, just the wordmark and a way back. Client
 * side, so no Site settings: WhatsApp uses the number from env.
 */
export default function GlobalError({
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
    <html lang={siteConfig.locale} className={fontVariables}>
      <head>
        <title>{`Something went wrong · ${siteConfig.name}`}</title>
      </head>
      <body className="min-h-dvh bg-(--bg) text-(--fg)">
        <header className="flex justify-center border-b border-(--rule) py-2">
          {/* A plain <a>: the app's router may be what failed. */}
          <a href={routes.home} className="rounded-brand">
            <Logo variant="word" tone="maroon" width={120} clearSpace />
          </a>
        </header>
        <main>
          <PageMessage
            illustration={<SpilledPouch />}
            eyebrow="Something went wrong"
            heading="Sorry, Ruhi didn’t load"
            actions={
              <>
                <Button onClick={() => retry()}>Try again</Button>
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
              Please try again in a moment. If it keeps happening, message us
              and we will help.
            </p>
          </PageMessage>
        </main>
      </body>
    </html>
  );
}
