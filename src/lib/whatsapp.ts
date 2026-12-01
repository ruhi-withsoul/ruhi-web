import { WHATSAPP_NUMBER_PATTERN } from "@/config/patterns";

/**
 * The only place WhatsApp URLs are built. The header, footer, menu and (in
 * Phase 6) the checkout provider all go through this.
 */

/**
 * A wa.me chat link: https://wa.me/<digits>?text=<encoded>.
 *
 * `number` must already be digits only with the country code (as Site
 * settings and env validate it); anything else throws rather than sending
 * people to the wrong chat. `text` pre-fills the message; it is encoded with
 * encodeURIComponent, so spaces, newlines, ₹ and emoji survive intact.
 */
export function buildWhatsAppUrl(number: string, text?: string): string {
  if (!WHATSAPP_NUMBER_PATTERN.test(number)) {
    throw new Error(
      `WhatsApp number must be digits only with country code, e.g. 919812345678 (got "${number}")`,
    );
  }
  const base = `https://wa.me/${number}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
