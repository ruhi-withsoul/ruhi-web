import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchFrame } from "@/components/brand/arch-frame";
import { ArchPattern } from "@/components/brand/arch-pattern";
import { Botanical } from "@/components/brand/botanical/botanical";
import { EmptyPouch } from "@/components/brand/empty-pouch";
import { LotusLoader } from "@/components/brand/lotus-loader";
import { OpenDoorway } from "@/components/brand/open-doorway";
import { SpilledPouch } from "@/components/brand/spilled-pouch";
import { GoldRule } from "@/components/brand/gold-rule";
import { Logo } from "@/components/brand/logo";
import { Lotus } from "@/components/brand/lotus";
import { PouchIllustration } from "@/components/brand/pouch-illustration";
import { Sparkle } from "@/components/brand/sparkle";
import { Reveal } from "@/components/motion/reveal";
import { listingTone } from "@/components/shop/listing-tone";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Pill } from "@/components/ui/pill";
import { Section } from "@/components/ui/section";
import { isDarkTone, sectionTones } from "@/components/ui/section-tones";
import {
  brandColors,
  logoVariants,
  type BrandColor,
  type LogoVariant,
} from "@/config/brand-assets";
import { env } from "@/config/env";
import { BagLoading } from "@/features/cart/bag-contents";
import { GuideSection } from "./_components/guide-section";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

// Literal class names so Tailwind can see them.
const swatchClass: Record<BrandColor, string> = {
  maroon: "bg-maroon",
  gold: "bg-gold",
  cream: "bg-cream",
  blush: "bg-blush",
  plum: "bg-plum",
};

const swatchUse: Record<BrandColor, string> = {
  maroon: "Primary. Logo, headings, solid buttons",
  gold: "Accent. Lotus, hairlines, sparkles",
  cream: "Main background",
  blush: "Soft panels, image frames",
  plum: "Body text, dark grounds",
};

const typeScale = [
  [
    "text-display",
    "Crafted with soul",
    "font-display font-extrabold text-display text-(--heading)",
  ],
  [
    "text-h1",
    "Thank you, made with care",
    "font-display font-bold text-h1 text-(--heading)",
  ],
  [
    "text-h2",
    "Filled as you choose",
    "font-display font-bold text-h2 text-(--heading)",
  ],
  [
    "text-h3",
    "For the people you love",
    "font-display font-bold text-h3 text-(--heading)",
  ],
  [
    "text-h4",
    "Wedding favours",
    "font-display font-bold text-h4 text-(--heading)",
  ],
  [
    "text-body",
    "Each pouch is filled and tied by hand in Kerala.",
    "text-body",
  ],
  ["text-small", "Delivered across Kerala.", "text-small"],
  [
    "text-label",
    "New collection",
    "text-label font-semibold tracking-label uppercase",
  ],
] as const;

// Width that keeps each logo comfortably above the 80px minimum.
const logoWidth: Record<LogoVariant, number> = {
  full: 220,
  word: 180,
  mono: 96,
  badge: 120,
};

export default function StyleguidePage() {
  // Dev and preview only.
  if (env.VERCEL_ENV === "production") notFound();

  return (
    <div>
      <Section tone="cream" className="relative overflow-hidden py-16 sm:py-24">
        <ArchPattern className="absolute inset-0" />
        <Container className="relative flex flex-col items-center gap-6 text-center">
          <Logo variant="full" tone="maroon" width={240} priority />
          <Eyebrow>Styleguide</Eyebrow>
          <Heading as="h1">The pieces of Ruhi</Heading>
          <p className="max-w-prose">
            Colours, type, tones, logos and motifs, in one place. Not shown in
            production.
          </p>
        </Container>
      </Section>

      <GuideSection id="colours" eyebrow="Tokens" title="Colour">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {(Object.keys(brandColors) as BrandColor[]).map((name) => (
            <li key={name} className="space-y-2">
              <div
                className={`aspect-square rounded-brand border border-(--rule) ${swatchClass[name]}`}
              />
              <p className="font-semibold">{name}</p>
              <p className="text-small">
                <code>{brandColors[name]}</code> · {swatchUse[name]}
              </p>
            </li>
          ))}
        </ul>
      </GuideSection>

      <GuideSection id="type" eyebrow="Tokens" title="Type scale" tone="blush">
        <dl className="space-y-6">
          {typeScale.map(([token, sample, className]) => (
            <div
              key={token}
              className="space-y-1 border-b border-(--rule) pb-4"
            >
              <dt className="text-small">
                <code>{token}</code>
              </dt>
              <dd className={className}>{sample}</dd>
            </div>
          ))}
        </dl>
      </GuideSection>

      {sectionTones.map((tone) => (
        <Section key={tone} tone={tone} className="py-14 sm:py-20">
          <Container className="space-y-6">
            <Eyebrow>Tone · {tone}</Eyebrow>
            <Heading as="h2">Made with care, for you</Heading>
            <p className="max-w-prose">
              Body text on {tone}. Filled with the things you choose, packed by
              hand and tied with ribbon. Say thank you plainly.
            </p>
            <p className="font-display text-h3 font-bold text-(--accent-large)">
              Large accent text
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button href="#logos">Shop the collection</Button>
              <Button variant="secondary">Our story</Button>
              <Pill>New</Pill>
            </div>
            <GoldRule variant="sparkle" className="max-w-md" />
            <Card className="max-w-md space-y-2">
              <Heading as="h3" size="h4">
                Thank-you pouch
              </Heading>
              <p className="text-small">A card on the {tone} tone.</p>
            </Card>
          </Container>
        </Section>
      ))}

      <GuideSection id="logos" eyebrow="Brand" title="Logo">
        <div className="grid gap-6 sm:grid-cols-2">
          {(["maroon", "cream"] as const).map((logoTone) => {
            const ground = logoTone === "maroon" ? "cream" : "maroon";
            return (
              <Section
                key={logoTone}
                as="div"
                tone={ground}
                className="flex flex-wrap items-center justify-center gap-8 rounded-brand border border-(--rule) p-8"
              >
                {logoVariants.map((variant) => (
                  <figure
                    key={variant}
                    className="flex flex-col items-center gap-2"
                  >
                    <Logo
                      variant={variant}
                      tone={logoTone}
                      width={logoWidth[variant]}
                    />
                    <figcaption className="text-small">
                      {variant} · {logoTone} on {ground}
                    </figcaption>
                  </figure>
                ))}
              </Section>
            );
          })}
        </div>
        <figure className="space-y-2">
          <Logo
            variant="word"
            tone="maroon"
            width={200}
            clearSpace
            className="outline outline-1 outline-(--rule) outline-dashed"
          />
          <figcaption className="text-small">
            Clear space: the height of the “u” on every side (dashed line).
          </figcaption>
        </figure>
      </GuideSection>

      <GuideSection id="motifs" eyebrow="Brand" title="Motifs" tone="blush">
        <div className="flex flex-wrap items-end gap-10">
          <figure className="flex flex-col items-center gap-2">
            <Lotus size={120} />
            <figcaption className="text-small">Lotus</figcaption>
          </figure>
          <figure className="flex flex-col items-center gap-2">
            <Sparkle size={32} />
            <figcaption className="text-small">Sparkle</figcaption>
          </figure>
          <figure className="flex w-40 flex-col items-center gap-2">
            <ArchFrame outline className="w-full">
              <div className="flex size-full items-center justify-center bg-cream">
                <Lotus size={64} />
              </div>
            </ArchFrame>
            <figcaption className="text-small">Arch frame</figcaption>
          </figure>
        </div>
        <div className="space-y-4">
          <GoldRule />
          <GoldRule variant="sparkle" />
        </div>
        <Section
          as="div"
          tone="maroon"
          className="relative h-48 overflow-hidden rounded-brand"
        >
          <ArchPattern className="absolute inset-0" />
          <p className="relative p-6 text-small">Arch pattern on maroon</p>
        </Section>
      </GuideSection>

      <GuideSection id="motion" eyebrow="Motion" title="Reveal">
        <p className="max-w-prose">
          A gentle fade and rise as each card scrolls into view. Off when
          reduced motion is on.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {["Pouches", "Boxes", "Favours"].map((item, i) => (
            <Reveal key={item} delay={i * 0.08}>
              <Card className="space-y-1">
                <Heading as="h3" size="h4">
                  {item}
                </Heading>
                <p className="text-small">Thoughtfully packed.</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </GuideSection>

      <GuideSection id="illustrations" eyebrow="Brand" title="Illustrations">
        {/* [data-art]: scripts/generate-share-art.mjs saves these. */}
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <div data-art="pouch">
            <PouchIllustration />
          </div>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} data-art={`plant-${index}`}>
              <div
                data-tone={listingTone(index)}
                className="rounded-brand bg-(--bg) p-4"
              >
                <Botanical index={index} className="w-full" />
              </div>
            </div>
          ))}
        </div>
      </GuideSection>

      <GuideSection
        id="messages"
        eyebrow="Brand"
        title="Message pictures"
        tone="blush"
      >
        <p className="max-w-prose">
          Round pictures for short messages: an empty bag or listing, a page
          that isn’t there, something gone wrong.
        </p>
        <div className="grid grid-cols-2 justify-items-center gap-8 md:grid-cols-3">
          {[
            ["Empty", <EmptyPouch key="empty" />],
            ["Not found", <OpenDoorway key="doorway" />],
            ["Error", <SpilledPouch key="spilled" />],
          ].map(([label, picture]) => (
            <figure
              key={String(label)}
              className="flex flex-col items-center gap-3"
            >
              {picture}
              <figcaption className="text-small">{label}</figcaption>
            </figure>
          ))}
        </div>
      </GuideSection>

      <GuideSection id="loading" eyebrow="Motion" title="Loading">
        <p className="max-w-prose">
          Pages arrive whole, so they never need a loader. Waits inside the
          browser do: a skeleton where the shape is known (the bag), the lotus
          where it isn’t (the thank-you page). Both are still under reduced
          motion.
        </p>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <LotusLoader />
          <div className="max-w-md">
            <BagLoading />
          </div>
        </div>
      </GuideSection>

      <Section tone="plum" className="py-10">
        <Container className="flex justify-center">
          <Logo
            variant="mono"
            tone={isDarkTone("plum") ? "cream" : "maroon"}
            width={64}
          />
        </Container>
      </Section>
    </div>
  );
}
