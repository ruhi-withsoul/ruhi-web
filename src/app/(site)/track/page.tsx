import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { TrackSkeleton } from "@/features/track/track-skeleton";
import { TrackView } from "@/features/track/track-view";
import { withBrandShareImage } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";

export const metadata: Metadata = withBrandShareImage({
  title: "Track your order",
  description:
    "See how your order is coming along, with its reference and your mobile number.",
  alternates: { canonical: routes.track },
});

/**
 * Track an order with its reference and the phone given at checkout.
 * Static: the form reads `?ref=` in the browser, behind its own Suspense
 * boundary, and asks the server only when sent.
 */
export default async function TrackPage() {
  const site = await getSite();
  return (
    // At least a screen tall: the answer appears below the form, and the
    // footer stays put meanwhile.
    <Section tone="cream" space="page" className="min-h-svh">
      <Container width="narrow" className="space-y-8">
        <div className="space-y-3">
          <Heading as="h1">Track your order</Heading>
          <p>
            Enter the reference from your order and the mobile number you gave
            us, and see how it is coming along.
          </p>
        </div>
        <Suspense fallback={<TrackSkeleton />}>
          <TrackView whatsappUrl={site.whatsappUrl} />
        </Suspense>
      </Container>
    </Section>
  );
}
