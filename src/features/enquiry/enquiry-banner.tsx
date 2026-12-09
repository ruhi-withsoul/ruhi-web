import { ArrowRight } from "lucide-react";
import { TrackClicks } from "@/components/analytics/track-clicks";
import { Lotus } from "@/components/brand/lotus";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { routes } from "@/lib/routes";

/**
 * A band (maroon, or blush) that invites a wedding or large-order enquiry: on the home
 * page, and on listings with products made in quantity. Its own heading,
 * so it reads as a section of its own.
 */
export function EnquiryBanner({
  place,
  heading = "Planning a wedding?",
  tone = "maroon",
}: {
  /** Where it is, for the click count. */
  place: "home" | "listing";
  heading?: string;
  /** Blush when the band above is maroon, so the two don't run together. */
  tone?: "maroon" | "blush";
}) {
  const headingId = `enquiry-banner-${place}`;
  return (
    <Section
      tone={tone}
      aria-labelledby={headingId}
      className="overflow-hidden py-14 sm:py-20"
    >
      <Container className="relative">
        <Lotus
          size={260}
          className="pointer-events-none absolute -top-6 right-0 hidden opacity-30 lg:block"
        />
        <Reveal className="max-w-2xl space-y-4">
          <Eyebrow>Weddings and large orders</Eyebrow>
          <Heading as="h2" id={headingId}>
            {heading}
          </Heading>
          <p>
            Favours for 50 guests or 500, filled and wrapped by hand. Tell us
            about the day in a few taps, and we will reply on WhatsApp with
            ideas and a quote.
          </p>
          <div className="pt-2">
            <TrackClicks event="enquiry_cta_click" properties={{ place }}>
              <Button href={routes.enquire} className="w-full sm:w-auto">
                Plan your favours
                <ArrowRight aria-hidden="true" className="size-5" />
              </Button>
            </TrackClicks>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
