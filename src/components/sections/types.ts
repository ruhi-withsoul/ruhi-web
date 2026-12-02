import type { Section, SectionType } from "@/lib/cms";

/** The section of one type, e.g. SectionOf<"hero"> is HeroSection. */
export type SectionOf<T extends SectionType> = Extract<Section, { type: T }>;

/** Site-wide values sections need, passed down from the route. */
export type SectionContext = {
  /** Digits with country code, from Site settings (or env). */
  whatsappNumber: string;
  /** Shown on Contact. From Site settings, or the config's default. */
  contactEmail?: string;
  /** The page's slug: home and contact have their own illustrations. */
  slug?: string;
};

/** What SectionRenderer passes every section component. */
export type SectionProps<T extends SectionType> = {
  section: SectionOf<T>;
  context: SectionContext;
  /** The id the section's heading carries; the <section> is labelled by it. */
  headingId: string;
  /** First on the page: its image is likely the LCP, so it loads first. */
  isFirst: boolean;
};
