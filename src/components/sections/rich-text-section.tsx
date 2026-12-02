import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { RichText } from "@/components/ui/rich-text";
import type { SectionProps } from "./types";

/**
 * A heading and formatted text in a narrow, readable column: policy pages
 * and the Contact page. First on the page, its heading is the page's h1.
 * Not wrapped in Reveal: long text should be there to read at once.
 */
export function RichTextSection({
  section,
  headingId,
  isFirst,
}: SectionProps<"richText">) {
  return (
    <Container width="narrow">
      <Heading as={isFirst ? "h1" : "h2"} size="h1" id={headingId}>
        {section.heading}
      </Heading>
      <RichText
        content={section.body}
        topLevel={isFirst ? 2 : 3}
        className="mt-8"
      />
    </Container>
  );
}
