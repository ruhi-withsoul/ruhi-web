import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { CheckoutView } from "@/features/checkout/checkout-view";
import { getSite } from "@/lib/site";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

/**
 * The bag and the details form. The page is static; the bag lives in the
 * browser and is priced by a server action when it loads.
 */
export default async function CheckoutPage() {
  const site = await getSite();
  return (
    // At least a screen tall: the bag is read in the browser, so what
    // shows here grows after load; this keeps the footer below the fold
    // meanwhile, so nothing visible shifts (CLS).
    <Section tone="cream" className="min-h-svh pt-8 pb-20 sm:pt-12 sm:pb-28">
      <Container>
        <Heading as="h1">Checkout</Heading>
        <div className="mt-8 sm:mt-12">
          <CheckoutView whatsappNumber={site.whatsappNumber} />
        </div>
      </Container>
    </Section>
  );
}
