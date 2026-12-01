import Image from "next/image";
import { ArchFrame } from "@/components/brand/arch-frame";
import { ArchPattern } from "@/components/brand/arch-pattern";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { LinkButton } from "@/components/ui/link-button";
import { isDarkTone } from "@/components/ui/section-tones";
import { resolveLink } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import type { SectionProps } from "./types";

/*
 * Image column width: 288px on phones, 384px from sm, half the container
 * from lg (max 512px inside the 1152px container). `sizes` must match.
 */
const MEDIA_WIDTH = "mx-auto w-full max-w-72 sm:max-w-sm lg:max-w-lg";
const IMAGE_SIZES =
  "(min-width: 1152px) 512px, (min-width: 1024px) calc(50vw - 64px), (min-width: 640px) 384px, 288px";

/**
 * The opening band. Phones: image above, text below. lg and up: text left,
 * image right. Not wrapped in Reveal: the image (or heading) is the LCP
 * element and must paint at once.
 */
export function HeroSection({
  section,
  headingId,
  isFirst,
}: SectionProps<"hero">) {
  const { eyebrow, heading, body, image, links } = section;
  const [primary, secondary] = links.map(resolveLink);

  return (
    <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="order-2 text-center lg:order-1 lg:text-left">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <Heading as="h1" size="display" id={headingId}>
          {heading}
        </Heading>
        {body && <p className="mx-auto mt-5 max-w-prose lg:mx-0">{body}</p>}
        {primary && (
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <LinkButton link={primary} />
            {secondary && <LinkButton link={secondary} variant="secondary" />}
          </div>
        )}
      </div>

      <div className="order-1 lg:order-2">
        {image ? (
          <ArchFrame ratio="4/5" outline className={MEDIA_WIDTH}>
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
          <HeroFallback dark={isDarkTone(section.tone)} priority={isFirst} />
        )}
      </div>
    </Container>
  );
}

/**
 * No photo yet: the full logo (which carries the tagline) on faint arches.
 * Same box as the image, so swapping one in later moves nothing.
 */
function HeroFallback({
  dark,
  priority,
}: {
  dark: boolean;
  priority: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-4/5 items-center justify-center",
        MEDIA_WIDTH,
      )}
    >
      <ArchPattern className="absolute inset-0" />
      <Logo
        variant="full"
        tone={dark ? "cream" : "maroon"}
        // With clear space, 200px fits the 288px phone column.
        width={200}
        priority={priority}
        title="Ruhi — Crafted with Soul"
        clearSpace
        className="relative"
      />
    </div>
  );
}
