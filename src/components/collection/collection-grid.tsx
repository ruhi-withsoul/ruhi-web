import { Reveal } from "@/components/motion/reveal";
import { staggerDelay } from "@/config/motion";
import type { CollectionCard as CollectionCardData } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";
import { CollectionCard } from "./collection-card";

/*
 * Two columns on phones. From lg: three, or two in a narrower centred row
 * when there are only two, so tiles never sit beside an empty column.
 * `sizes` must match.
 */
const SIZES_THREE = "(min-width: 1152px) 352px, (min-width: 1024px) 30vw, 50vw";
const SIZES_TWO = "(min-width: 1024px) 368px, 50vw";

type CollectionGridProps = {
  collections: readonly CollectionCardData[];
  /** h3 under a section's h2; h2 on /collections. */
  headingLevel?: "h2" | "h3";
  className?: string;
};

/** Collection tiles in a grid, gently staggered in. */
export function CollectionGrid({
  collections,
  headingLevel,
  className,
}: CollectionGridProps) {
  const three = collections.length >= 3;
  return (
    <ul
      role="list"
      className={cn(
        "mx-auto grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8",
        three ? "lg:grid-cols-3" : "max-w-3xl",
        className,
      )}
    >
      {collections.map((collection, index) => (
        <li key={collection.slug}>
          <Reveal delay={staggerDelay(index)} className="h-full">
            <CollectionCard
              collection={collection}
              sizes={three ? SIZES_THREE : SIZES_TWO}
              headingLevel={headingLevel}
            />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
