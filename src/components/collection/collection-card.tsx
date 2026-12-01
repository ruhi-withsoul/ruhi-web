import Image from "next/image";
import Link from "next/link";
import { ArchFrame } from "@/components/brand/arch-frame";
import type { CollectionCard as CollectionCardData } from "@/lib/cms";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";

type CollectionCardProps = {
  collection: CollectionCardData;
  /** The image's `sizes`, matching the grid it sits in. */
  sizes: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

/**
 * A collection tile: its image in a 3:4 arch, title and a short line. The
 * title is the one link; its ::after covers the tile (see ProductCard).
 * Without an image the arch shows its blush ground.
 */
export function CollectionCard({
  collection,
  sizes,
  headingLevel: Title = "h3",
  className,
}: CollectionCardProps) {
  const { title, slug, description, heroImage } = collection;
  return (
    <article
      className={cn(
        "relative flex flex-col items-center text-center",
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-(--focus)",
        "rounded-brand",
        className,
      )}
    >
      <ArchFrame ratio="3/4" outline className="w-full">
        {heroImage && (
          <Image
            src={heroImage.url}
            alt={heroImage.alt}
            fill
            sizes={sizes}
            className="object-cover"
          />
        )}
      </ArchFrame>
      <Title className="mt-5 font-display text-h3 font-bold text-(--heading)">
        <Link
          href={routes.collection(slug)}
          className="after:absolute after:inset-0 after:rounded-brand focus-visible:outline-none"
        >
          {title}
        </Link>
      </Title>
      {description && <p className="mt-2 max-w-sm text-small">{description}</p>}
    </article>
  );
}
