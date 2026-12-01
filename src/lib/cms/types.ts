/**
 * Domain types: what the rest of the app knows about content. Nothing here
 * mentions Contentful; swapping the CMS means writing new mappers to these.
 *
 * Money is integer paise throughout (1 rupee = 100 paise). Format at the
 * edge with formatPrice from @/lib/format.
 */

/** An image with its intrinsic size, so next/image can reserve space (no CLS). */
export type Image = {
  /** Absolute URL of the original file. The image loader adds size/format params. */
  url: string;
  width: number;
  height: number;
  /** Alt text. Empty string means decorative. */
  alt: string;
};

export type Seo = {
  title: string;
  description: string | null;
  ogImage: Image | null;
  noindex: boolean;
};

/** A resolved link: internal links are already turned into site paths. */
export type Link = {
  label: string;
  href: string;
  /** True for off-site URLs (open with rel="noopener"). */
  external: boolean;
};

// ---------------------------------------------------------------------------
// Rich text: a small, CMS-neutral tree. Only what the editor allows.

export type RichTextSpan = {
  type: "text";
  value: string;
  bold?: boolean;
  italic?: boolean;
};

export type RichTextInline =
  RichTextSpan | { type: "link"; href: string; children: RichTextSpan[] };

export type RichTextBlock =
  | { type: "paragraph"; children: RichTextInline[] }
  | { type: "heading"; level: 3 | 4; children: RichTextInline[] }
  | { type: "list"; ordered: boolean; items: RichTextInline[][] };

export type RichText = RichTextBlock[];

// ---------------------------------------------------------------------------
// Catalogue

/** Just enough of a category to link to it. */
export type CategorySummary = {
  name: string;
  slug: string;
  /** Slugs from the top level down, e.g. ["gifting", "thank-you-pouches"]. */
  path: string[];
};

export type Category = CategorySummary & {
  id: string;
  parent: CategorySummary | null;
  description: string | null;
  image: Image | null;
  /** Sort order among siblings (lower first). */
  order: number;
};

export type CategoryNode = Category & { children: CategoryNode[] };

export type Availability = "inStock" | "madeToOrder" | "soldOut";

export type ProductVariant = {
  id: string;
  label: string;
  /** Overrides the product price, in paise. Null means "same as the product". */
  price: number | null;
  sku: string | null;
};

/** Just enough of a collection to link to it. */
export type CollectionSummary = {
  title: string;
  slug: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  category: CategorySummary;
  collections: CollectionSummary[];
  shortDescription: string | null;
  description: RichText | null;
  /** Paise. Null exactly when `priceOnRequest` is true. */
  price: number | null;
  /** Paise. Only set when higher than `price`. */
  compareAtPrice: number | null;
  priceOnRequest: boolean;
  /** At least one image; the first is the main one. */
  images: [Image, ...Image[]];
  /** What is inside, one line each (e.g. "100 g roasted cashews"). */
  contents: string[];
  minOrderQty: number;
  leadTimeDays: number | null;
  customisable: boolean;
  availability: Availability;
  featured: boolean;
  variants: ProductVariant[];
  seo: Seo | null;
};

export type Collection = CollectionSummary & {
  id: string;
  description: string | null;
  heroImage: Image | null;
  /** In the order the editor set. */
  products: Product[];
  seo: Seo | null;
};

/** A collection as shown on a collection grid card. */
export type CollectionCard = CollectionSummary & {
  description: string | null;
  heroImage: Image | null;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  place: string | null;
};

// ---------------------------------------------------------------------------
// Pages and sections

export type ProductGridSource =
  | { kind: "featured" }
  | { kind: "category"; slug: string }
  | { kind: "collection"; slug: string };

type SectionBase = { id: string };

export type HeroSection = SectionBase & {
  type: "hero";
  eyebrow: string | null;
  heading: string;
  body: string | null;
  image: Image | null;
  /** Up to two buttons; the first is the main one. */
  links: Link[];
};

export type ProductGridSection = SectionBase & {
  type: "productGrid";
  eyebrow: string | null;
  heading: string;
  source: ProductGridSource;
  limit: number;
  products: Product[];
};

export type CollectionGridSection = SectionBase & {
  type: "collectionGrid";
  eyebrow: string | null;
  heading: string;
  collections: CollectionCard[];
};

export type StorySection = SectionBase & {
  type: "story";
  eyebrow: string | null;
  heading: string;
  /** Paragraphs, in order. */
  body: string[];
  image: Image | null;
  imageSide: "left" | "right";
};

export type TestimonialsSection = SectionBase & {
  type: "testimonials";
  heading: string;
  testimonials: Testimonial[];
};

export type WhatsAppCalloutSection = SectionBase & {
  type: "whatsAppCallout";
  heading: string;
  body: string | null;
  buttonLabel: string;
};

/** Discriminated on `type`; one renderer per member (Phase 3). */
export type Section =
  | HeroSection
  | ProductGridSection
  | CollectionGridSection
  | StorySection
  | TestimonialsSection
  | WhatsAppCalloutSection;

export type SectionType = Section["type"];

export type Page = {
  id: string;
  title: string;
  slug: string;
  sections: Section[];
  seo: Seo | null;
};

export type SiteSettings = {
  tagline: string;
  /** Digits only with country code, e.g. 919812345678. */
  whatsappNumber: string;
  deliveryNote: string;
  announcement: string | null;
  instagramUrl: string | null;
  navLinks: Link[];
  defaultSeo: Seo;
};

// ---------------------------------------------------------------------------
// Queries

export type ProductQuery = {
  /** Only products in this category… */
  categorySlug?: string;
  /** …or in any category below it too. */
  includeDescendants?: boolean;
  /** Only products in this collection, in the collection's order. */
  collectionSlug?: string;
  /** Only products marked featured. */
  featured?: boolean;
  limit?: number;
};
