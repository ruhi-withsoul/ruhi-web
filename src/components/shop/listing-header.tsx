import type { ReactNode } from "react";
import { Botanical } from "@/components/brand/botanical/botanical";
import { Bloom } from "@/components/motion/bloom";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils/cn";
import { listingHeaderClassName as layout } from "./listing-layout";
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
        <div className={layout.grid}>
          <div className={layout.text}>
            <Eyebrow className={layout.eyebrow}>{eyebrow}</Eyebrow>
            <Heading as="h1" size="display" className={layout.heading}>
              {heading}
            </Heading>
            {description && (
              <p className={cn(layout.description, "text-pretty")}>
                {description}
              </p>
            )}
          </div>
          <Bloom className={layout.plant}>
            <Botanical index={index} className="size-full" />
          </Bloom>
        </div>
      </Container>
    </Section>
  );
}
