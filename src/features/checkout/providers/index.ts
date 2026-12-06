import type { CheckoutProvider } from "../types";
import { WHATSAPP_PROVIDER_ID, createWhatsAppProvider } from "./whatsapp";

/** The id of the provider getCheckoutProvider returns, saved with each order. */
export const CHECKOUT_PROVIDER_ID = WHATSAPP_PROVIDER_ID;

/** What a provider may need from the site. */
type ProviderConfig = {
  /** Digits with country code, from Site settings. */
  whatsappNumber: string;
};

/**
 * The checkout provider in use. The UI calls only `submit(draft)` and
 * follows the result; it never knows which provider it has.
 *
 * Adding payments (Razorpay) later:
 *   1. providers/razorpay.ts exports createRazorpayProvider(config), whose
 *      `submit` calls a server action that creates a Razorpay order from
 *      the draft (amounts from the server's reconciled lines, never the
 *      browser) and returns { type: "redirect", url } to the hosted
 *      checkout, or { type: "error", message }.
 *   2. Choose it here (by config or a feature flag); the WhatsApp provider
 *      stays for price-on-request orders, which can't be paid up front.
 *   3. Nothing in the UI changes.
 */
export function getCheckoutProvider(config: ProviderConfig): CheckoutProvider {
  return createWhatsAppProvider(config.whatsappNumber);
}
