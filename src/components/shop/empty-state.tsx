import { EmptyPouch } from "@/components/brand/empty-pouch";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import { headingClassName } from "@/components/ui/heading";

/** Pre-typed when someone asks for something we don't list yet. */
const CUSTOM_REQUEST_MESSAGE =
  "Hello Ruhi, I am looking for something made for me. Could you help?";

/**
 * When a listing has nothing in it: a warm line and a way to ask for
 * something made to order.
 */
export function EmptyState({ whatsappNumber }: { whatsappNumber: string }) {
  return (
    <div className="mx-auto flex max-w-prose flex-col items-center gap-4 py-12 text-center">
      <EmptyPouch />
      <p className={headingClassName("h4")}>Nothing here just yet.</p>
      <p>
        We are making more with care. If you have something in mind, tell us and
        we will make it for you.
      </p>
      <WhatsAppButton
        href={buildWhatsAppUrl(whatsappNumber, CUSTOM_REQUEST_MESSAGE)}
        className="mt-2"
      >
        Ask us on WhatsApp
      </WhatsAppButton>
    </div>
  );
}
