import { MessageCircle } from "lucide-react";
import { Sparkle } from "@/components/brand/sparkle";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";

/** Pre-typed when someone asks for something we don't list yet. */
export const CUSTOM_REQUEST_MESSAGE =
  "Hello Ruhi, I am looking for something made for me. Could you help?";

/**
 * When a listing has nothing in it: a warm line and a way to ask for
 * something made to order.
 */
export function EmptyState({ whatsappNumber }: { whatsappNumber: string }) {
  return (
    <div className="mx-auto flex max-w-prose flex-col items-center gap-4 py-12 text-center">
      <Sparkle size={20} />
      <p className="font-display text-h4 font-bold text-(--heading)">
        Nothing here just yet.
      </p>
      <p>
        We are making more with care. If you have something in mind, tell us and
        we will make it for you.
      </p>
      <Button
        href={buildWhatsAppUrl(whatsappNumber, CUSTOM_REQUEST_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2"
      >
        <MessageCircle aria-hidden="true" className="size-5" />
        Ask us on WhatsApp
      </Button>
    </div>
  );
}
