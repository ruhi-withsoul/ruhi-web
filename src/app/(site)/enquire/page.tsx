import type { Metadata } from "next";
import { HandTied } from "@/components/brand/hand-tied";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading, headingClassName } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { EnquiryView } from "@/features/enquiry/enquiry-view";
import { withBrandShareImage } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";

const DESCRIPTION =
  "Favours for weddings and celebrations, from 50 pieces to 500 and more, filled and wrapped by hand. Tell us about the day and we will reply with ideas and a quote.";

export const metadata: Metadata = withBrandShareImage({
  title: "Weddings and large orders",
  description: DESCRIPTION,
  alternates: { canonical: routes.enquire },
});

/** How it goes, in three short lines. */
const STEPS = [
  {
    title: "Tell us about the day",
    body: "The occasion, how many, and what feels right. Two minutes.",
  },
  {
    title: "We reply on WhatsApp",
    body: "With ideas, a sample if you like, and an exact quote.",
  },
  {
    title: "Made and delivered",
    body: "Filled and tied by hand, and brought to you anywhere in Kerala.",
  },
] as const;

/**
 * Weddings and large orders: a short intro, then the enquiry in four
 * steps. The page is static; the form reads today's date and anything
 * already typed in the browser.
 */
export default async function EnquirePage() {
  const site = await getSite();
  return (
    <>
      <Section tone="blush" className="pt-8 pb-10 sm:pt-14 sm:pb-16">
        <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
          <div>
            <Eyebrow>Weddings and large orders</Eyebrow>
            <Heading as="h1" className="mt-3 max-w-3xl">
              Favours your guests will keep.
            </Heading>
            <p className="mt-4 max-w-2xl">
              From 50 pieces to 500 and more, each one filled and wrapped by
              hand for your day. Tell us a little about it, and we will take it
              from there.
            </p>
            {/* Phones: one line each, so the form starts near the top. */}
            <ol className="mt-6 grid gap-2 sm:mt-8 sm:grid-cols-3 sm:gap-8">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex items-baseline gap-3 sm:block sm:border-t sm:border-(--rule) sm:pt-4"
                >
                  <p className={headingClassName("h4", "tabular-nums")}>
                    {index + 1}
                  </p>
                  <p className="font-semibold sm:mt-1">{step.title}</p>
                  <p className="hidden text-small sm:block">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <HandTied className="mx-auto hidden w-72 lg:block" />
        </Container>
      </Section>

      {/* At least a screen tall: the form mounts in the browser, and this
          keeps the footer below the fold meanwhile (no layout shift). */}
      <Section tone="cream" className="min-h-svh pt-10 pb-20 sm:pt-14 sm:pb-28">
        <Container>
          <EnquiryView whatsappNumber={site.whatsappNumber} />
        </Container>
      </Section>
    </>
  );
}
