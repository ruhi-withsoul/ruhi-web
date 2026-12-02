import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SentView } from "@/features/checkout/sent-view";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: false },
};

/** After an order is sent to WhatsApp. Everything here is from this tab's session. */
export default function CheckoutSentPage() {
  return (
    // At least a screen tall: the order is read in the browser after load,
    // and this keeps the footer below the fold meanwhile (no layout shift).
    <Section tone="cream" className="min-h-svh py-20 sm:py-28">
      <Container width="narrow">
        <SentView />
      </Container>
    </Section>
  );
}
