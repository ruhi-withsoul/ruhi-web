import type { ReactNode } from "react";
import { Sparkle } from "@/components/brand/sparkle";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";

type PageMessageProps = {
  eyebrow?: string;
  heading: string;
  children: ReactNode;
  /** Buttons under the text, e.g. back to the shop and WhatsApp. */
  actions?: ReactNode;
};

/** A short centred message: placeholders, not found, errors. */
export function PageMessage({
  eyebrow,
  heading,
  children,
  actions,
}: PageMessageProps) {
  return (
    <Section tone="cream" className="py-20 sm:py-28">
      <Container
        width="narrow"
        className="flex flex-col items-center gap-5 text-center"
      >
        <Sparkle size={20} />
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Heading as="h1">{heading}</Heading>
        <div className="max-w-prose space-y-3">{children}</div>
        {actions && (
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            {actions}
          </div>
        )}
      </Container>
    </Section>
  );
}
