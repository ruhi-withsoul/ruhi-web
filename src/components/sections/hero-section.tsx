import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { ArchFrame } from "@/components/brand/arch-frame";
import { GiftBoxIllustration } from "@/components/brand/gift-box-illustration";
import { PouchIllustration } from "@/components/brand/pouch-illustration";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { LinkButton } from "@/components/ui/link-button";
import { quietLinkClassName } from "@/components/ui/quiet-link-class";
import { SiteLink } from "@/components/ui/site-link";
import { HOME_SLUG, resolveLink } from "@/lib/routes";
import { ARCH_SIZE, FirstScreen } from "./first-screen";
import type { SectionProps } from "./types";

// The arch is at most half the screen wide and 4/5 of its height (split),
// or about two thirds of a phone's width (stacked).
const IMAGE_SIZES =
  "(min-width: 640px) and (min-aspect-ratio: 1/1) min(50vw, 80vh), 70vw";

/**
 * The opening band. The arch holds the section's photo, or a brand
 * illustration when there is none.
 *
 * Not wrapped in Reveal: the image (or heading) is the LCP element and must
 * paint at once.
 */
export function HeroSection({
  section,
  context,
  headingId,
  isFirst,
}: SectionProps<"hero">) {
  const { eyebrow, heading, body, image, links } = section;
  const Illustration =
    context.slug === HOME_SLUG ? PouchIllustration : GiftBoxIllustration;
  const [primary, secondary] = links.map(resolveLink);

  return (
    <FirstScreen
      picture={
        image ? (
          <ArchFrame ratio="4/5" outline className={ARCH_SIZE}>
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={IMAGE_SIZES}
              preload={isFirst}
              fetchPriority={isFirst ? "high" : undefined}
              loading={isFirst ? "eager" : undefined}
              className="object-cover"
            />
          </ArchFrame>
        ) : (
          <Illustration className={ARCH_SIZE} />
        )
      }
    >
      {eyebrow && (
        <Eyebrow className="mb-3 split:mb-5 short:split:hidden">
          {eyebrow}
        </Eyebrow>
      )}
      <Heading
        as="h1"
        size="display"
        id={headingId}
        className="max-sm:text-h1 short:text-h2"
      >
        {heading}
      </Heading>
      {body && (
        <p className="mx-auto mt-4 max-w-prose text-balance split:mx-0 lg:split:mt-6 short:split:mt-2">
          {body}
        </p>
      )}
      {primary && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 split:justify-start lg:split:mt-10 short:split:mt-4">
          <LinkButton link={primary} />
          {secondary && (
            <SiteLink link={secondary} className={quietLinkClassName()}>
              {secondary.label}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-(--duration-fast) ease-brand motion-safe:group-hover:translate-x-1"
              />
            </SiteLink>
          )}
        </div>
      )}
    </FirstScreen>
  );
}
