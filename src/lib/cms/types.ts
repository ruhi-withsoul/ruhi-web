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

/**
 * Where a link points. Internal targets name the entity, not its URL: the
 * URL scheme lives in @/lib/routes (hrefFor / resolveLink), so the CMS
 * layer never builds paths for links.
 */
export type LinkTarget =
  | { kind: "page"; slug: string }
  | { kind: "category"; path: string[] }
  | { kind: "collection"; slug: string }
  | { kind: "product"; slug: string }
  /** What an editor typed: https://…, mailto:, tel: or a site path ("/shop"). */
  | { kind: "url"; url: string };

/** A CMS link entry. Render it through resolveLink from @/lib/routes. */
export type Link = {
  label: string;
  target: LinkTarget;
};

/** A titled list of links, e.g. a footer column. May be empty. */
export type LinkGroup = {
  title: string;
  links: Link[];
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
  /** ISO 8601, when last published. Null if the CMS didn't say. */
  updatedAt: string | null;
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

/** The symbol on Indian food labels. Products with no mark leave it null. */
export type VegMark = "veg" | "nonVeg";

/** Label details for a product that contains food. Each is null if not given. */
export type FoodDetails = {
  /** As on the label, largest first. */
  ingredients: string | null;
  allergens: string | null;
  vegMark: VegMark | null;
  /** Short, e.g. "Best within 30 days". */
  bestBefore: string | null;
};

/** Something a customer can put in a fill-your-own pouch or box. */
export type Filling = {
  id: string;
  name: string;
  /** How much one is, or a word about it, e.g. "50 g, lightly salted". */
  description: string | null;
  image: Image | null;
  /** Paise for one, added to the product's price. May be 0. */
  price: number;
  /** Shown, greyed, but can't be chosen. */
  soldOut: boolean;
  vegMark: VegMark | null;
  allergens: string | null;
};

/** What a fill-your-own product can hold. */
export type FillingMenu = {
  /** Most fillings in one, a filling chosen twice counting twice. At least 1. */
  max: number;
  /** In the editor's order. At least one. */
  options: [Filling, ...Filling[]];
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
  /**
   * Set for a fill-your-own pouch or box: the customer chooses its
   * fillings, and each adds its price to the product's.
   */
  fillings: FillingMenu | null;
  /** Set exactly when the product contains food. */
  food: FoodDetails | null;
  /** Where it is made, e.g. "India". Never empty. */
  countryOfOrigin: string;
  seo: Seo | null;
  /** ISO 8601, first published. Drives "newest". Null if the CMS didn't say. */
  createdAt: string | null;
  /** ISO 8601, last published (sitemap). Null if the CMS didn't say. */
  updatedAt: string | null;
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
  /** `path` is the category's full path, for linking to it. */
  | { kind: "category"; slug: string; path: string[] }
  | { kind: "collection"; slug: string };

/**
 * A section's background colour. The colour pairs for each tone live in
 * globals.css; components/ui/section-tones.ts lists the same four.
 */
export type SectionTone = "cream" | "blush" | "maroon" | "plum";

type SectionBase = { id: string; tone: SectionTone };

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
  /** Typed into WhatsApp for them when they tap the button. */
  prefillMessage: string;
};

/** A heading and formatted text, e.g. a policy page. */
export type RichTextSection = SectionBase & {
  type: "richText";
  heading: string;
  body: RichText;
};

/** Discriminated on `type`; one renderer per member (components/sections). */
export type Section =
  | HeroSection
  | ProductGridSection
  | CollectionGridSection
  | StorySection
  | TestimonialsSection
  | WhatsAppCalloutSection
  | RichTextSection;

export type SectionType = Section["type"];

export type Page = {
  id: string;
  title: string;
  slug: string;
  sections: Section[];
  seo: Seo | null;
};

/** The person who handles complaints (Consumer Protection (E-Commerce) Rules). */
export type GrievanceOfficer = {
  name: string;
  designation: string;
  email: string;
  phone: string | null;
};

export type SiteSettings = {
  tagline: string;
  /** Digits only with country code, e.g. 919812345678. */
  whatsappNumber: string;
  deliveryNote: string;
  announcement: string | null;
  /** Only set when there is an announcement. */
  announcementLink: Link | null;
  instagramUrl: string | null;
  navLinks: Link[];
  /** Footer columns, in order. Groups whose links all failed to resolve are kept, empty. */
  footerLinkGroups: LinkGroup[];
  defaultSeo: Seo;
  /** The registered business name. Null until filled in. */
  businessName: string | null;
  /** One string per line. Empty until filled in. */
  businessAddress: string[];
  contactEmail: string | null;
  contactPhone: string | null;
  /** Null unless name, designation and email are all filled in. */
  grievanceOfficer: GrievanceOfficer | null;
  /** 14 digits. Null until filled in. */
  fssaiNumber: string | null;
};

// ---------------------------------------------------------------------------
// Queries

export const PRODUCT_SORTS = [
  "featured",
  "price-asc",
  "price-desc",
  "newest",
] as const;

/**
 * - `featured`   featured first, then by name
 * - `price-*`    by the lowest price you can pay; price on request always last
 * - `newest`     most recently added first
 */
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export type ProductQuery = {
  /** Only products in the category at this full path… */
  categoryPath?: readonly string[];
  /** …or with this slug (prefer the path: slugs may repeat across branches)… */
  categorySlug?: string;
  /** …or in any category below it too. */
  includeDescendants?: boolean;
  /**
   * Only products in this collection. Without `sort` they keep the
   * collection's order; with it, they are sorted like any other list.
   */
  collectionSlug?: string;
  /** Only products marked featured. */
  featured?: boolean;
  /** Defaults to "featured" (or the collection's order, see above). */
  sort?: ProductSort;
  /** Items to skip after sorting, for paging. */
  skip?: number;
  limit?: number;
};

/** One page of a product listing. */
export type ProductList = {
  items: Product[];
  /** Every match before skip/limit, so a page can tell if there is more. */
  total: number;
};
