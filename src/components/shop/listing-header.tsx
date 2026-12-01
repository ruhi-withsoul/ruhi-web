import Image from "next/image";
import type { ReactNode } from "react";
import { ArchFrame } from "@/components/brand/arch-frame";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import type { Image as ImageData } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";

type ListingHeaderProps = {
  eyebrow: string;
  heading: string;
  description?: string | null;
  /** Shown in an arch beside the text (above it on phones). */
  image?: ImageData | null;
  /** Breadcrumbs, above everything. */
  before?: ReactNode;
  className?: string;
};

/*
 * Arch width: 128px on phones, 192px from sm, 240px from lg. `sizes` must
 * match. Kept small so products stay near the top on phones.
 */
const IMAGE_SIZES =
  "(min-width: 1024px) 240px, (min-width: 640px) 192px, 128px";

/**
 * The top of /shop, a category or a collection: eyebrow, h1, a line of
 * description and an optional arch-framed image. The image may be the
 * LCP element, so it loads first and isn't animated.
 */
export function ListingHeader({
  eyebrow,
  heading,
  description,
  image,
  before,
  className,
}: ListingHeaderProps) {
  return (
    <header className={className}>
      {before}
      <div
        className={cn(
          "mt-4 grid items-center gap-6",
          image && "sm:grid-cols-[1fr_auto] sm:gap-10",
        )}
      >
        <div className="max-w-2xl">
          <Eyebrow className="mb-3">{eyebrow}</Eyebrow>
          <Heading as="h1">{heading}</Heading>
          {description && <p className="mt-4 max-w-prose">{description}</p>}
        </div>
        {image && (
          <ArchFrame
            ratio="3/4"
            outline
            className="order-first mx-auto w-32 sm:order-last sm:w-48 lg:w-60"
          >
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={IMAGE_SIZES}
              preload
              fetchPriority="high"
              loading="eager"
              className="object-cover"
            />
          </ArchFrame>
        )}
      </div>
    </header>
  );
}
