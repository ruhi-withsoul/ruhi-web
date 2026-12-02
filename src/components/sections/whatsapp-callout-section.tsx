import { MessageCircle } from "lucide-react";
import { TrackClicks } from "@/components/analytics/track-clicks";
import { Lotus } from "@/components/brand/lotus";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import type { SectionProps } from "./types";

/**
 * An invitation to message us. The number comes from Site settings; the
 * message is pre-typed from the section, and can be changed before sending.
 */
export function WhatsAppCalloutSection({
  section,
  context,
  headingId,
}: SectionProps<"whatsAppCallout">) {
  const { heading, body, buttonLabel, prefillMessage } = section;
  const href = buildWhatsAppUrl(context.whatsappNumber, prefillMessage);

  return (
    <Container width="narrow" className="text-center">
      <Reveal>
        <Lotus size={56} className="mx-auto mb-6" />
        <Heading as="h2" id={headingId}>
          {heading}
        </Heading>
        {body && <p className="mx-auto mt-4 max-w-prose">{body}</p>}
        <TrackClicks event="whatsapp_callout_click">
          <Button
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8"
          >
            <MessageCircle aria-hidden="true" className="size-5" />
            {buttonLabel}
          </Button>
        </TrackClicks>
      </Reveal>
    </Container>
  );
}
