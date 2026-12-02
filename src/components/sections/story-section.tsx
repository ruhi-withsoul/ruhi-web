import Image from "next/image";
import { DawnLotus } from "@/components/brand/dawn-lotus";
import { HandTied } from "@/components/brand/hand-tied";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { staggerDelay } from "@/config/motion";
import { HOME_SLUG } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import type { SectionProps } from "./types";

/*
 * Picture: up to 18rem on phones, 24rem from sm, half the container up to
 * 34rem from md; always short enough to fit the screen. `sizes` must match
 * (above 1440px the root font size grows, see globals.css).
 */
const PICTURE_SIZE =
  "mx-auto w-full max-w-[clamp(11rem,100svh-8rem,18rem)] sm:max-w-[clamp(11rem,100svh-8rem,24rem)] md:max-w-[clamp(11rem,100svh-8rem,34rem)]";
const IMAGE_SIZES =
  "(min-width: 1440px) calc(15.3vw + 324px), (min-width: 1280px) 544px, (min-width: 768px) calc(50vw - 44px), (min-width: 640px) 384px, 288px";

/**
 * A round picture beside a few paragraphs, the first set as a lead. The
 * picture is the section's photo, or the brand illustration when there is
 * none. Phones: picture above. md and up: on the side the editor chose.
 */
export function StorySection({
  section,
  context,
  headingId,
}: SectionProps<"story">) {
  const { eyebrow, heading, body, image, imageSide } = section;
  const Illustration = context.slug === HOME_SLUG ? DawnLotus : HandTied;
  const [lead, ...rest] = body;
  const right = imageSide === "right";
  const pictureClassName = cn(PICTURE_SIZE, right ? "md:mr-0" : "md:ml-0");

  return (
    <Container className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
      <Reveal className={cn(right && "md:order-2")}>
        {image ? (
          <div
            className={cn(
              "relative aspect-square overflow-hidden rounded-full bg-blush",
              pictureClassName,
            )}
          >
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={IMAGE_SIZES}
              className="object-cover"
            />
            {/* The same hairline ring as the illustration. */}
            <span
              aria-hidden="true"
              className="absolute inset-[3%] rounded-full border border-(--rule)"
            />
          </div>
        ) : (
          <Illustration className={pictureClassName} />
        )}
      </Reveal>

      <Reveal delay={staggerDelay(1)} className="max-w-prose">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <Heading as="h2" size="h1" id={headingId}>
          {heading}
        </Heading>
        {lead && (
          <p className="mt-6 text-h3 text-pretty text-(--heading)">{lead}</p>
        )}
        {rest.length > 0 && (
          <div className="mt-5 space-y-4 text-pretty">
            {rest.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        )}
      </Reveal>
    </Container>
  );
}
