import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import type { SectionTone } from "@/components/ui/section-tones";

type GuideSectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  tone?: SectionTone;
  children: ReactNode;
};

/** One titled band of the styleguide. */
export function GuideSection({
  id,
  eyebrow,
  title,
  tone = "cream",
  children,
}: GuideSectionProps) {
  return (
    <Section
      id={id}
      tone={tone}
      aria-labelledby={`${id}-title`}
      className="py-14 sm:py-20"
    >
      <Container className="space-y-8">
        <header className="space-y-2">
          <Eyebrow>{eyebrow}</Eyebrow>
          <Heading as="h2" id={`${id}-title`}>
            {title}
          </Heading>
        </header>
        {children}
      </Container>
    </Section>
  );
}
