import { CollectionGrid } from "@/components/collection/collection-grid";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionIntro } from "./section-intro";
import type { SectionProps } from "./types";

/** Collection tiles. SectionRenderer leaves it out when empty. */
export function CollectionGridSection({
  section,
  headingId,
}: SectionProps<"collectionGrid">) {
  const { eyebrow, heading, collections } = section;

  return (
    <Container>
      <Reveal>
        <SectionIntro
          eyebrow={eyebrow}
          heading={heading}
          headingId={headingId}
          align="center"
        />
      </Reveal>
      <CollectionGrid collections={collections} className="mt-10" />
    </Container>
  );
}
