import { EnvelopeIllustration } from "@/components/brand/envelope-illustration";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { RichText } from "@/components/ui/rich-text";
import { CONTACT_SLUG } from "@/lib/routes";
import type { SectionProps } from "./types";

/**
 * A heading and formatted text in a narrow, readable column: policy pages
 * and the Contact page, where it opens beside the illustration. First on the
 * page, its heading is the page's h1. Not wrapped in Reveal: long text
 * should be there to read at once.
 */
export function RichTextSection({
  section,
  context,
  headingId,
  isFirst,
}: SectionProps<"richText">) {
  const text = (
    <>
      <Heading as={isFirst ? "h1" : "h2"} size="h1" id={headingId}>
        {section.heading}
      </Heading>
      <RichText
        content={section.body}
        topLevel={isFirst ? 2 : 3}
        className="mt-8"
      />
    </>
  );

  if (isFirst && context.slug === CONTACT_SLUG) {
    return (
      <Container className="grid items-start gap-10 md:grid-cols-2 lg:gap-16">
        <div className="max-w-2xl wrap-break-word">{text}</div>
        <div className="max-md:order-first md:sticky md:top-24 short:static">
          <EnvelopeIllustration className="mx-auto w-full max-w-40 md:mr-0 md:max-w-[clamp(11rem,var(--fit-portrait),30rem)]" />
        </div>
      </Container>
    );
  }

  return <Container width="narrow">{text}</Container>;
}
