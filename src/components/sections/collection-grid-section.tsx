import { CollectionCard } from "@/components/collection/collection-card";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { staggerDelay } from "@/config/motion";
import { cn } from "@/lib/utils/cn";
import { SectionIntro } from "./section-intro";
import type { SectionProps } from "./types";

/*
 * Two columns on phones. From lg: three, or two in a narrower centred row
 * when there are only two, so tiles never sit beside an empty column.
 * `sizes` must match.
 */
const SIZES_THREE = "(min-width: 1152px) 352px, (min-width: 1024px) 30vw, 50vw";
const SIZES_TWO = "(min-width: 1024px) 368px, 50vw";

/** Collection tiles. SectionRenderer leaves it out when empty. */
export function CollectionGridSection({
  section,
  headingId,
}: SectionProps<"collectionGrid">) {
  const { eyebrow, heading, collections } = section;
  const three = collections.length >= 3;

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
      <ul
        role="list"
        className={cn(
          "mx-auto mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8",
          three ? "lg:grid-cols-3" : "max-w-3xl",
        )}
      >
        {collections.map((collection, index) => (
          <li key={collection.slug}>
            <Reveal delay={staggerDelay(index)} className="h-full">
              <CollectionCard
                collection={collection}
                sizes={three ? SIZES_THREE : SIZES_TWO}
              />
            </Reveal>
          </li>
        ))}
      </ul>
    </Container>
  );
}
