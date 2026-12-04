import { Reveal } from "@/components/motion/reveal";
import { staggerDelay } from "@/config/motion";
import type { CollectionCard as CollectionCardData } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";
import { CollectionCard } from "./collection-card";

type CollectionGridProps = {
  collections: readonly CollectionCardData[];
  /** h3 under a section's h2; h2 on /collections. */
  headingLevel?: "h2" | "h3";
  className?: string;
};

/**
 * Collection tiles, gently staggered in. One column on phones, two from md,
 * three from lg when there are at least three.
 */
export function CollectionGrid({
  collections,
  headingLevel,
  className,
}: CollectionGridProps) {
  return (
    <ul
      role="list"
      className={cn(
        "grid gap-4 sm:gap-6",
        collections.length >= 2 && "md:grid-cols-2",
        collections.length >= 3 && "lg:grid-cols-3",
        className,
      )}
    >
      {collections.map((collection, index) => (
        <li key={collection.slug}>
          <Reveal delay={staggerDelay(index)} className="h-full">
            <CollectionCard
              collection={collection}
              index={index}
              headingLevel={headingLevel}
            />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
