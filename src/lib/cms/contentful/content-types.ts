/**
 * Contentful content type IDs, as created by scripts/contentful/migrations.
 * Migrations spell IDs out literally (they are history and must not change
 * when this file does); everything else imports them from here.
 */
export const CONTENT_TYPE = {
  siteSettings: "siteSettings",
  link: "link",
  linkGroup: "linkGroup",
  seo: "seo",
  category: "category",
  product: "product",
  productVariant: "productVariant",
  filling: "filling",
  collection: "collection",
  page: "page",
  sectionHero: "sectionHero",
  sectionProductGrid: "sectionProductGrid",
  sectionCollectionGrid: "sectionCollectionGrid",
  sectionStory: "sectionStory",
  sectionTestimonials: "sectionTestimonials",
  sectionWhatsAppCallout: "sectionWhatsAppCallout",
  sectionRichText: "sectionRichText",
  testimonial: "testimonial",
} as const;

export type ContentTypeId = (typeof CONTENT_TYPE)[keyof typeof CONTENT_TYPE];

/** Section content types, in the order editors see them. */
export const SECTION_CONTENT_TYPES = [
  CONTENT_TYPE.sectionHero,
  CONTENT_TYPE.sectionProductGrid,
  CONTENT_TYPE.sectionCollectionGrid,
  CONTENT_TYPE.sectionStory,
  CONTENT_TYPE.sectionTestimonials,
  CONTENT_TYPE.sectionWhatsAppCallout,
  CONTENT_TYPE.sectionRichText,
] as const;
