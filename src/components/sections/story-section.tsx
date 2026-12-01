import Image from "next/image";
import { ArchFrame } from "@/components/brand/arch-frame";
import { GoldRule } from "@/components/brand/gold-rule";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { staggerDelay } from "@/config/motion";
import { cn } from "@/lib/utils/cn";
import type { SectionProps } from "./types";

// Image column: 320px on phones, 384px from sm, up to 448px at lg.
const IMAGE_SIZES =
  "(min-width: 1024px) 448px, (min-width: 640px) 384px, 320px";

/**
 * A picture in an arch beside a few paragraphs. Phones: picture above.
 * lg and up: on the side the editor chose. Without a picture, the text
 * sits centred on its own.
 */
export function StorySection({ section, headingId }: SectionProps<"story">) {
  const { eyebrow, heading, body, image, imageSide } = section;

  const text = (
    <div className={cn(!image && "text-center")}>
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <Heading as="h2" id={headingId}>
        {heading}
      </Heading>
      <GoldRule
        variant="sparkle"
        className={cn("my-6 max-w-48", !image && "mx-auto")}
      />
      <div className="space-y-4">
        {body.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </div>
  );

  if (!image) {
    return (
      <Container width="narrow">
        <Reveal>{text}</Reveal>
      </Container>
    );
  }

  return (
    <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <Reveal className={cn(imageSide === "right" && "lg:order-2")}>
        <ArchFrame
          ratio="4/5"
          outline
          className="mx-auto w-full max-w-80 sm:max-w-sm lg:max-w-md"
        >
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes={IMAGE_SIZES}
            className="object-cover"
          />
        </ArchFrame>
      </Reveal>
      <Reveal delay={staggerDelay(1)} className="max-w-prose">
        {text}
      </Reveal>
    </Container>
  );
}
