import type { Section } from "@/lib/cms";
import { HOME_SLUG } from "@/lib/routes";

/** Pages that show brand illustrations instead of their hero and story photos. */
const ILLUSTRATED_PAGES = new Set([HOME_SLUG, "our-story"]);

/**
 * The page's sections, without the hero and story photos where the design
 * calls for illustrations (those sections draw one when they have no photo).
 */
export function withIllustrations(
  slug: string,
  sections: readonly Section[],
): readonly Section[] {
  if (!ILLUSTRATED_PAGES.has(slug)) return sections;
  return sections.map((section) =>
    section.type === "hero" || section.type === "story"
      ? { ...section, image: null }
      : section,
  );
}
