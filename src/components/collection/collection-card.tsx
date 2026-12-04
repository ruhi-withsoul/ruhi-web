import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Botanical } from "@/components/brand/botanical/botanical";
import { listingTone } from "@/components/shop/listing-tone";
import { Bloom } from "@/components/motion/bloom";
import type { CollectionCard as CollectionCardData } from "@/lib/cms";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";

type CollectionCardProps = {
  collection: CollectionCardData;
  /** Place in the grid: picks the tile's ground and plant. */
  index: number;
  headingLevel?: "h2" | "h3";
  className?: string;
};

/**
 * A collection tile: title and a short line on a dark panel, with a plant
 * growing from its floor that blooms in view and opens a little on hover.
 * Plants go by position, so a new collection needs no artwork; its page
 * opens with the same plant. The title is the one link; its ::after covers the
 * tile (see ProductCard), lifted above the plant panel, which is positioned
 * and would otherwise take the clicks on its half.
 */
export function CollectionCard({
  collection,
  index,
  headingLevel: Title = "h3",
  className,
}: CollectionCardProps) {
  const { title, slug, description } = collection;
  return (
    <article
      data-tone={listingTone(index)}
      className={cn(
        "group @container relative h-full overflow-hidden rounded-brand bg-(--bg) text-(--fg)",
        className,
      )}
    >
      <div className="flex h-full min-h-60 flex-col @min-[20rem]:flex-row @min-[34rem]:min-h-96">
        <div className="flex flex-1 flex-col p-6 @min-[20rem]:pr-2 @min-[34rem]:p-10 @min-[34rem]:pr-2">
          <Title className="font-display text-h3 font-bold text-(--heading) @min-[34rem]:text-h2">
            <Link
              href={routes.collection(slug)}
              className="after:absolute after:inset-0 after:z-10 after:rounded-brand focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-(--focus)"
            >
              {title}
            </Link>
          </Title>
          {description && (
            <p className="mt-3 max-w-sm text-small text-pretty @min-[34rem]:text-body">
              {description}
            </p>
          )}
          <span
            aria-hidden="true"
            className="mt-auto hidden pt-6 @min-[20rem]:block"
          >
            <span className="inline-flex size-11 items-center justify-center rounded-full border border-(--rule) transition-colors duration-(--duration-fast) ease-brand group-hover:bg-(--btn-bg) group-hover:text-(--btn-fg)">
              <ArrowRight className="size-5" />
            </span>
          </span>
        </div>
        <Bloom className="relative min-h-52 @min-[20rem]:w-[46%] @min-[20rem]:shrink-0">
          <Botanical
            index={index}
            className="absolute inset-x-2 top-4 bottom-0 h-[calc(100%-1rem)] w-[calc(100%-1rem)]"
          />
        </Bloom>
      </div>
    </article>
  );
}
