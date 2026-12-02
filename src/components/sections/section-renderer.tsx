import type { ComponentType } from "react";
import { Section } from "@/components/ui/section";
import type { Section as SectionData, SectionType } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";
import { CollectionGridSection } from "./collection-grid-section";
import { HeroSection } from "./hero-section";
import { ProductGridSection } from "./product-grid-section";
import { RichTextSection } from "./rich-text-section";
import { StorySection } from "./story-section";
import { TestimonialsSection } from "./testimonials-section";
import type { SectionContext, SectionOf, SectionProps } from "./types";
import { WhatsAppCalloutSection } from "./whatsapp-callout-section";

/** One renderer per section type. A new type won't compile until it has one. */
const SECTION_COMPONENTS: {
  [T in SectionType]: ComponentType<SectionProps<T>>;
} = {
  hero: HeroSection,
  productGrid: ProductGridSection,
  collectionGrid: CollectionGridSection,
  story: StorySection,
  testimonials: TestimonialsSection,
  whatsAppCallout: WhatsAppCalloutSection,
  richText: RichTextSection,
};

/** Why a section has nothing to show, or null if it has. */
const EMPTY_REASON: {
  [T in SectionType]?: (section: SectionOf<T>) => string | null;
} = {
  productGrid: (s) =>
    s.products.length === 0 ? "no published products match it" : null,
  collectionGrid: (s) =>
    s.collections.length === 0 ? "none of its collections are published" : null,
  testimonials: (s) =>
    s.testimonials.length === 0
      ? "none of its testimonials are published"
      : null,
  richText: (s) => (s.body.length === 0 ? "its text is empty" : null),
};

/**
 * True when the sections already give the page its h1: a hero anywhere,
 * or a text or WhatsApp section at the top. Otherwise the route adds one.
 */
export function sectionsHaveH1(sections: readonly SectionData[]): boolean {
  const visible = sections.filter((section) => !skipReason(section));
  return (
    visible.some((s) => s.type === "hero") ||
    visible[0]?.type === "richText" ||
    visible[0]?.type === "whatsAppCallout"
  );
}

const logged = new Set<string>();

/** Log a skipped section once per server process, not on every render. */
function logSkipOnce(section: { id: string; type: string }, reason: string) {
  const key = `${section.id}:${reason}`;
  if (logged.has(key)) return;
  logged.add(key);
  console.warn(
    `[sections] Left out ${section.type} section (entry ${section.id}): ${reason}.`,
  );
}

function skipReason(section: SectionData): string | null {
  if (!(section.type in SECTION_COMPONENTS)) {
    return `the site has no renderer for “${section.type}”`;
  }
  const empty = EMPTY_REASON[section.type] as
    ((s: SectionData) => string | null) | undefined;
  return empty?.(section) ?? null;
}

/** Sections drawn with <FirstScreen>, which brings its own spacing. */
function fillsFirstScreen(section: SectionData, index: number): boolean {
  return (
    section.type === "hero" ||
    (section.type === "whatsAppCallout" && index === 0)
  );
}

type SectionRendererProps = {
  sections: readonly SectionData[];
  context: SectionContext;
};

/**
 * A CMS page's sections, top to bottom, each in a <Section> of its tone and
 * labelled by its heading. Unknown or empty sections render nothing.
 * Neighbours of the same tone read as one band, so the second drops its
 * top padding rather than doubling the gap.
 */
export function SectionRenderer({ sections, context }: SectionRendererProps) {
  const visible = sections.filter((section) => {
    const reason = skipReason(section);
    if (reason) logSkipOnce(section, reason);
    return !reason;
  });

  return visible.map((section, index) => {
    // Safe: SECTION_COMPONENTS maps each type to the component for that
    // type, but TypeScript can't correlate the lookup with `section`.
    const Component = SECTION_COMPONENTS[section.type] as ComponentType<
      SectionProps<SectionType>
    >;
    const headingId = `section-${section.id}`;
    const above = visible[index - 1];
    // A first screen ends on its own edge, so what follows keeps its padding.
    const sameToneAbove =
      above?.tone === section.tone && !fillsFirstScreen(above, index - 1);
    return (
      <Section
        key={section.id}
        tone={section.tone}
        aria-labelledby={headingId}
        data-section={section.type}
        className={cn(
          "py-16 sm:py-24",
          fillsFirstScreen(section, index) && "py-0 sm:py-0",
          sameToneAbove && "pt-0 sm:pt-0",
        )}
      >
        <Component
          section={section}
          context={context}
          headingId={headingId}
          isFirst={index === 0}
        />
      </Section>
    );
  });
}
