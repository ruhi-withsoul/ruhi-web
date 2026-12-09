import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { EnquirySentView } from "@/features/enquiry/enquiry-sent-view";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: false },
};

/** After an enquiry is sent to WhatsApp. Everything here is from this tab's session. */
export default function EnquireSentPage() {
  return (
    <Section tone="cream" space="page" className="min-h-svh">
      <Container width="narrow">
        <EnquirySentView />
      </Container>
    </Section>
  );
}
