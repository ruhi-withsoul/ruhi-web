import {
  buildBagOrderMessage,
  type BagMessageLimits,
  type BagOrderMessage,
} from "@/lib/whatsapp/messages";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import type { CheckoutProvider, OrderDraft } from "../types";

/**
 * Longest wa.me URL we send. Some phones and browsers cut longer links;
 * 2,000 characters is the long-standing safe limit.
 */
export const URL_BUDGET = 2000;

/**
 * Ever shorter versions of the message, tried in order until the URL fits.
 * First the note (the customer can add more in WhatsApp), then plain
 * punctuation, then names, then options, and only then fillings. Every
 * line, quantity and total always stays.
 * Deterministic: the same order always gives the same message.
 */
export const SHORTENING_STEPS: readonly BagMessageLimits[] = [
  {},
  { maxNoteLength: 160 },
  { maxNoteLength: 160, plain: true },
  { maxNoteLength: 80, maxNameLength: 32, plain: true },
  { maxNoteLength: 40, maxNameLength: 22, plain: true },
  { maxNoteLength: 24, maxNameLength: 16, plain: true },
  // Last resort, for bags of long names with long options.
  { maxNoteLength: 24, maxNameLength: 16, maxLabelLength: 24, plain: true },
  // Fill-your-own bags: shorter lists of fillings, and at the very end
  // none (the saved order, by its ref, still has them).
  ...[60, 30, 0].map((maxFillingsLength) => ({
    maxNoteLength: 24,
    maxNameLength: 16,
    maxLabelLength: 24,
    maxFillingsLength,
    plain: true,
  })),
];

export function toBagMessage(draft: OrderDraft): BagOrderMessage {
  return {
    ref: draft.ref,
    lines: draft.lines.map((line) => ({
      name: line.name,
      variantLabel: line.variantLabel,
      fillings: line.fillings ?? [],
      quantity: line.qty,
      lineTotal: line.lineTotal,
    })),
    subtotal: draft.subtotal,
    hasPriceOnRequest: draft.hasPriceOnRequest,
    customerName: draft.details.name,
    place: draft.details.town,
    pincode: draft.details.pincode,
    neededBy: draft.details.neededBy,
    note: draft.details.note,
  };
}

/**
 * The wa.me link for an order: the full message if it fits in
 * URL_BUDGET, else the first shortened version that does. If none does
 * (a bag far beyond MAX_LINES), the shortest one.
 */
export function buildOrderUrl(
  whatsappNumber: string,
  draft: OrderDraft,
): string {
  const message = toBagMessage(draft);
  let url = "";
  for (const limits of SHORTENING_STEPS) {
    url = buildWhatsAppUrl(
      whatsappNumber,
      buildBagOrderMessage(message, limits),
    );
    if (url.length <= URL_BUDGET) return url;
  }
  return url;
}

export const WHATSAPP_PROVIDER_ID = "whatsapp";

/** Orders go to our WhatsApp Business chat, pre-typed for the customer. */
export function createWhatsAppProvider(
  whatsappNumber: string,
): CheckoutProvider {
  return {
    id: WHATSAPP_PROVIDER_ID,
    async submit(draft) {
      try {
        return { type: "redirect", url: buildOrderUrl(whatsappNumber, draft) };
      } catch (error) {
        console.error("[checkout] WhatsApp link failed", error);
        return {
          type: "error",
          message:
            "We could not open WhatsApp just now. Please try again, or message us directly.",
        };
      }
    },
  };
}
