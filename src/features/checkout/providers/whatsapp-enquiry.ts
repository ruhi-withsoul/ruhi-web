import { buildEnquiryMessage } from "@/lib/whatsapp/messages";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import type { EnquiryDraft } from "@/features/enquiry/types";
import type { EnquiryProvider } from "../types";
import { URL_BUDGET, WHATSAPP_PROVIDER_ID } from "./whatsapp";

/**
 * Ever shorter notes, tried in order until the URL fits. Everything else
 * is short and always stays; the saved enquiry, by its ref, keeps the
 * whole note.
 */
export const ENQUIRY_NOTE_STEPS: readonly (number | undefined)[] = [
  undefined,
  240,
  120,
  40,
  0,
];

/** The wa.me link for an enquiry, within URL_BUDGET where it can be. */
export function buildEnquiryUrl(
  whatsappNumber: string,
  draft: EnquiryDraft,
): string {
  const message = {
    ...draft.enquiry,
    ref: draft.ref,
    customerName: draft.enquiry.name,
  };
  let url = "";
  for (const maxNoteLength of ENQUIRY_NOTE_STEPS) {
    url = buildWhatsAppUrl(
      whatsappNumber,
      buildEnquiryMessage(message, { maxNoteLength }),
    );
    if (url.length <= URL_BUDGET) return url;
  }
  return url;
}

/** Enquiries go to our WhatsApp Business chat, pre-typed for the customer. */
export function createWhatsAppEnquiryProvider(
  whatsappNumber: string,
): EnquiryProvider {
  return {
    id: WHATSAPP_PROVIDER_ID,
    async submit(draft) {
      try {
        return {
          type: "redirect",
          url: buildEnquiryUrl(whatsappNumber, draft),
        };
      } catch (error) {
        console.error("[enquiry] WhatsApp link failed", error);
        return {
          type: "error",
          message:
            "We could not open WhatsApp just now. Please try again, or message us directly.",
        };
      }
    },
  };
}
