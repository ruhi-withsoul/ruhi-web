import type { ReactNode } from "react";
import { Botanical } from "@/components/brand/botanical/botanical";
import { Bloom } from "@/components/motion/bloom";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { listingTone } from "./listing-tone";

type ListingHeaderProps = {
  eyebrow: string;
  heading: string;
  description?: string | null;
  /** Place among its kind: picks the ground and the plant. */
  index: number;
  /** Breadcrumbs, above everything. */
  before: ReactNode;
};

/**
 * The top of /shop, a category, /collections or a collection: a full-width
 * band with a plant growing from its floor. A collection's matches its tile.
 * Kept well under one screen so the products start in view. Phones: the
 * plant sits under the text.
 */
export function ListingHeader({
  eyebrow,
  heading,
  description,
  index,
  before,
}: ListingHeaderProps) {
  return (
    <Section as="header" tone={listingTone(index)} className="pt-4">
      <Container>
        {before}
        <div className="grid sm:grid-cols-[minmax(0,1fr)_40%] sm:gap-8">
          <div className="py-6 sm:self-center sm:pb-12 lg:pb-20 short:sm:pb-6">
            <Eyebrow className="mb-3">{eyebrow}</Eyebrow>
            <Heading as="h1" size="display" className="max-sm:text-h1">
              {heading}
            </Heading>
            {description && (
              <p className="mt-4 max-w-prose text-pretty lg:mt-6">
                {description}
              </p>
            )}
          </div>
          <Bloom className="h-40 sm:h-72 sm:self-end lg:h-96 short:h-52">
            <Botanical index={index} className="size-full" />
          </Bloom>
        </div>
      </Container>
    </Section>
  );
}
