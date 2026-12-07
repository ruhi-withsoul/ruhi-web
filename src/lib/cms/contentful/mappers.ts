import { z } from "zod";
import {
  EMAIL_PATTERN,
  FSSAI_PATTERN,
  LINK_URL_PATTERN,
  PHONE_PATTERN,
  SLUG_PATTERN,
  WHATSAPP_NUMBER_PATTERN,
} from "@/config/patterns";
import type {
  Category,
  CategoryNode,
  CategorySummary,
  Collection,
  CollectionCard,
  CollectionSummary,
  Filling,
  FillingMenu,
  FoodDetails,
  GrievanceOfficer,
  Image,
  Link,
  LinkGroup,
  LinkTarget,
  Page,
  Product,
  ProductVariant,
  Section,
  SectionTone,
  SectionType,
  Seo,
  SiteSettings,
  Testimonial,
  VegMark,
} from "../types";
import { CONTENT_TYPE, type ContentTypeId } from "./content-types";
import { cmsLog } from "./log";
import {
  linkSchema,
  type EntryCollection,
  type RawAsset,
  type RawEntry,
} from "./raw";
import { createResolver, type Resolver } from "./resolve";
import { richTextDocumentSchema, toRichText } from "./rich-text";

/**
 * Raw Contentful entries → domain types. Every entry is zod-parsed here.
 * An invalid entry is skipped with a server log that names it, so one bad
 * product never takes a page down. Rupees become paise here and only here.
 */

// ---------------------------------------------------------------------------
// Context and helpers

type MapContext = {
  resolve: Resolver;
  /** Every published, valid category by entry ID (paths already built). */
  categoryById: ReadonlyMap<string, Category>;
};

/** Build the mapping context for one API response. */
export function createMapContext(
  response: EntryCollection,
  categories: readonly Category[],
): MapContext {
  return {
    resolve: createResolver(response),
    categoryById: new Map(categories.map((c) => [c.id, c])),
  };
}

const slug = z.string().regex(SLUG_PATTERN, "Use lowercase words and hyphens");
const text = z.string().trim().min(1);

/** Rupees (as editors type them) → paise. */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

function labelOf(entry: RawEntry): string | undefined {
  const { name, title, heading, label, slug: entrySlug } = entry.fields;
  return [name, title, heading, label, entrySlug].find(
    (value): value is string => typeof value === "string",
  );
}

function describeIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join(".") || "entry"}: ${issue.message}`)
    .join("; ");
}

function refOf(entry: RawEntry) {
  return { id: entry.sys.id, label: labelOf(entry) };
}

function isType(entry: RawEntry, contentType: string): boolean {
  return entry.sys.contentType.sys.id === contentType;
}

/** Parse an entry's fields, or log why it was skipped and return null. */
function parseFields<T extends z.ZodType>(
  schema: T,
  entry: RawEntry,
  kind: string,
): z.infer<T> | null {
  const result = schema.safeParse(entry.fields);
  if (result.success) return result.data;
  cmsLog.skipped(kind, refOf(entry), describeIssues(result.error));
  return null;
}

/** Trimmed text, or null if empty or missing. */
function textOrNull(value: string | undefined): string | null {
  return value?.trim() || null;
}

function nonNull<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/** Resolve and map a list of links, dropping unpublished or invalid ones. */
function mapLinks<T>(
  links: readonly unknown[] | undefined,
  ctx: MapContext,
  map: (entry: RawEntry, ctx: MapContext) => T | null,
): T[] {
  return (links ?? [])
    .map((link) => ctx.resolve.entry(link))
    .filter(nonNull)
    .map((entry) => map(entry, ctx))
    .filter(nonNull);
}

// ---------------------------------------------------------------------------
// Assets

const assetFields = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  file: z.object({
    url: z.string(),
    contentType: z.string(),
    details: z
      .object({
        image: z.object({ width: z.number(), height: z.number() }).optional(),
      })
      .optional(),
  }),
});

/** Map an image asset. Null if missing, unpublished or not an image. */
function mapImage(asset: RawAsset | null): Image | null {
  if (!asset) return null;
  const parsed = assetFields.safeParse(asset.fields);
  const size = parsed.data?.file.details?.image;
  if (!parsed.success || !size) {
    cmsLog.warn(`Asset ${asset.sys.id} is not a usable image; left out.`);
    return null;
  }
  const { file, description, title } = parsed.data;
  const alt = description?.trim() ?? "";
  if (!alt) {
    cmsLog.devWarn(
      `Image "${title ?? asset.sys.id}" has no description, so it has no alt text. Add one in Contentful (Media → the image → Description).`,
    );
  }
  return {
    // The API returns protocol-relative URLs ("//images.ctfassets.net/…").
    url: file.url.startsWith("//") ? `https:${file.url}` : file.url,
    width: size.width,
    height: size.height,
    alt,
  };
}

// ---------------------------------------------------------------------------
// SEO and links

const seoFields = z.object({
  title: text,
  description: z.string().optional(),
  ogImage: linkSchema.optional(),
  noindex: z.boolean().optional(),
});

function mapSeo(entry: RawEntry, ctx: MapContext): Seo | null {
  const fields = parseFields(seoFields, entry, "SEO");
  if (!fields) return null;
  return {
    title: fields.title,
    description: fields.description?.trim() || null,
    ogImage: mapImage(ctx.resolve.asset(fields.ogImage)),
    noindex: fields.noindex ?? false,
  };
}

function resolveSeo(link: unknown, ctx: MapContext): Seo | null {
  const entry = ctx.resolve.entry(link);
  return entry ? mapSeo(entry, ctx) : null;
}

const linkFields = z
  .object({
    label: text,
    internal: linkSchema.optional(),
    url: z.string().regex(LINK_URL_PATTERN).optional(),
  })
  .refine((f) => (f.internal === undefined) !== (f.url === undefined), {
    message: "Fill in exactly one of “Link to a page” or “Web address”",
  });

const slugFields = z.object({ slug });

/** What an internal link entry points at, or null if it can't be linked. */
function targetOf(target: RawEntry, ctx: MapContext): LinkTarget | null {
  if (isType(target, CONTENT_TYPE.category)) {
    const category = ctx.categoryById.get(target.sys.id);
    return category ? { kind: "category", path: [...category.path] } : null;
  }
  const parsed = slugFields.safeParse(target.fields);
  if (!parsed.success) return null;
  if (isType(target, CONTENT_TYPE.page)) {
    return { kind: "page", slug: parsed.data.slug };
  }
  if (isType(target, CONTENT_TYPE.collection)) {
    return { kind: "collection", slug: parsed.data.slug };
  }
  return null;
}

function mapLink(entry: RawEntry, ctx: MapContext): Link | null {
  if (!isType(entry, CONTENT_TYPE.link)) return null;
  const fields = parseFields(linkFields, entry, "link");
  if (!fields) return null;
  if (fields.url) {
    return { label: fields.label, target: { kind: "url", url: fields.url } };
  }
  const linked = ctx.resolve.entry(fields.internal);
  const target = linked && targetOf(linked, ctx);
  if (!target) {
    // Usually the target is still a draft; the link appears once it is published.
    cmsLog.warn(
      `Link "${fields.label}" points to something not published yet; left out.`,
    );
    return null;
  }
  return { label: fields.label, target };
}

function resolveLink(link: unknown, ctx: MapContext): Link | null {
  const entry = ctx.resolve.entry(link);
  return entry ? mapLink(entry, ctx) : null;
}

const linkGroupFields = z.object({
  title: text,
  links: z.array(linkSchema).optional(),
});

/** A titled group of links. Unresolvable links are dropped; the group may end up empty. */
function mapLinkGroup(entry: RawEntry, ctx: MapContext): LinkGroup | null {
  if (!isType(entry, CONTENT_TYPE.linkGroup)) return null;
  const fields = parseFields(linkGroupFields, entry, "link group");
  if (!fields) return null;
  return { title: fields.title, links: mapLinks(fields.links, ctx, mapLink) };
}

// ---------------------------------------------------------------------------
// Categories

const categoryFields = z.object({
  name: text,
  slug,
  parent: linkSchema.optional(),
  description: z.string().optional(),
  image: linkSchema.optional(),
  order: z.number().int().optional(),
});

/** Deepest nesting we follow; also stops a parent loop. */
const MAX_CATEGORY_DEPTH = 8;

/**
 * Map every category in a response and compute each one's path from the
 * top. A category whose parent is unpublished is treated as top level.
 * A category in a parent loop is skipped.
 */
export function mapCategories(response: EntryCollection): Category[] {
  const resolve = createResolver(response);
  type Parsed = z.infer<typeof categoryFields> & {
    id: string;
    updatedAt: string | null;
  };
  const parsed = new Map<string, Parsed>();
  for (const entry of response.items) {
    if (!isType(entry, CONTENT_TYPE.category)) continue;
    const fields = parseFields(categoryFields, entry, "category");
    if (fields) {
      parsed.set(entry.sys.id, {
        ...fields,
        id: entry.sys.id,
        updatedAt: entry.sys.updatedAt ?? null,
      });
    }
  }

  const pathOf = (start: Parsed): string[] | null => {
    const path: string[] = [];
    const seen = new Set<string>();
    let current: Parsed | undefined = start;
    while (current) {
      if (seen.has(current.id) || path.length >= MAX_CATEGORY_DEPTH)
        return null;
      seen.add(current.id);
      path.unshift(current.slug);
      current = current.parent ? parsed.get(current.parent.sys.id) : undefined;
    }
    return path;
  };

  const summaries = new Map<string, CategorySummary>();
  for (const category of parsed.values()) {
    const path = pathOf(category);
    if (!path) {
      cmsLog.skipped(
        "category",
        { id: category.id, label: category.name },
        "its parents loop back to itself; pick a different parent",
      );
      continue;
    }
    summaries.set(category.id, {
      name: category.name,
      slug: category.slug,
      path,
    });
  }

  return [...parsed.values()].flatMap((category): Category[] => {
    const summary = summaries.get(category.id);
    if (!summary) return [];
    const parent = category.parent
      ? (summaries.get(category.parent.sys.id) ?? null)
      : null;
    return [
      {
        ...summary,
        id: category.id,
        parent: parent && { ...parent },
        description: category.description?.trim() || null,
        image: mapImage(resolve.asset(category.image)),
        order: category.order ?? 0,
        updatedAt: category.updatedAt,
      },
    ];
  });
}

function byOrderThenName(a: Category, b: Category): number {
  return a.order - b.order || a.name.localeCompare(b.name, "en-IN");
}

/** Nest a flat category list into a tree, siblings sorted by order then name. */
export function buildCategoryTree(
  categories: readonly Category[],
): CategoryNode[] {
  const nodes = new Map<string, CategoryNode>(
    categories.map((c) => [c.id, { ...c, children: [] }]),
  );
  const pathKey = (path: readonly string[]) => path.join("/");
  const byPath = new Map(
    [...nodes.values()].map((node) => [pathKey(node.path), node]),
  );
  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parent && byPath.get(pathKey(node.parent.path));
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  const sort = (list: CategoryNode[]) => {
    list.sort(byOrderThenName);
    list.forEach((node) => sort(node.children));
  };
  sort(roots);
  return roots;
}

/** IDs of a category and everything below it. */
export function descendantIds(
  rootId: string,
  categories: readonly Category[],
): string[] {
  const root = categories.find((c) => c.id === rootId);
  if (!root) return [];
  const prefix = root.path.join("/");
  return categories
    .filter((c) => {
      const key = c.path.join("/");
      return key === prefix || key.startsWith(`${prefix}/`);
    })
    .map((c) => c.id);
}

function summarise({ name, slug, path }: CategorySummary): CategorySummary {
  return { name, slug, path: [...path] };
}

// ---------------------------------------------------------------------------
// Products

const vegMarkField = z.enum(["veg", "nonVeg", "none"]).optional();

const productFields = z.object({
  name: text,
  slug,
  category: linkSchema,
  collections: z.array(linkSchema).optional(),
  shortDescription: z.string().optional(),
  description: richTextDocumentSchema.optional(),
  priceInr: z.number().int().nonnegative().optional(),
  compareAtPriceInr: z.number().int().nonnegative().optional(),
  priceOnRequest: z.boolean().optional(),
  images: z.array(linkSchema).min(1),
  contents: z.array(z.string()).optional(),
  minOrderQty: z.number().int().min(1).optional(),
  leadTimeDays: z.number().int().min(0).optional(),
  customisable: z.boolean().optional(),
  availability: z.enum(["inStock", "madeToOrder", "soldOut"]),
  featured: z.boolean().optional(),
  variants: z.array(linkSchema).optional(),
  fillings: z.array(linkSchema).optional(),
  maxFillings: z.number().int().min(1).optional(),
  seo: linkSchema.optional(),
  isFood: z.boolean().optional(),
  ingredients: z.string().optional(),
  allergens: z.string().optional(),
  vegMark: vegMarkField,
  bestBefore: z.string().optional(),
  countryOfOrigin: z.string().optional(),
});

/** Where a product is made when the editor leaves it empty. */
export const DEFAULT_COUNTRY_OF_ORIGIN = "India";

/** "none" and unset both mean no mark. */
function vegMarkOf(value: z.infer<typeof vegMarkField>): VegMark | null {
  return value === undefined || value === "none" ? null : value;
}

function mapFood(fields: z.infer<typeof productFields>): FoodDetails | null {
  if (!fields.isFood) return null;
  return {
    ingredients: textOrNull(fields.ingredients),
    allergens: textOrNull(fields.allergens),
    vegMark: vegMarkOf(fields.vegMark),
    bestBefore: textOrNull(fields.bestBefore),
  };
}

const fillingFields = z.object({
  name: text,
  description: z.string().optional(),
  image: linkSchema.optional(),
  priceInr: z.number().int().nonnegative(),
  soldOut: z.boolean().optional(),
  vegMark: vegMarkField,
  allergens: z.string().optional(),
});

function mapFilling(entry: RawEntry, ctx: MapContext): Filling | null {
  if (!isType(entry, CONTENT_TYPE.filling)) return null;
  const fields = parseFields(fillingFields, entry, "filling");
  if (!fields) return null;
  return {
    id: entry.sys.id,
    name: fields.name,
    description: textOrNull(fields.description),
    image: fields.image ? mapImage(ctx.resolve.asset(fields.image)) : null,
    price: rupeesToPaise(fields.priceInr),
    soldOut: fields.soldOut ?? false,
    vegMark: vegMarkOf(fields.vegMark),
    allergens: textOrNull(fields.allergens),
  };
}

/**
 * The fillings a product offers, or null for an ordinary product. Fillings
 * without "Most fillings" can't be offered (the customer wouldn't know
 * when to stop), so the product sells as it is and the editor is told.
 */
function mapFillingMenu(
  fields: z.infer<typeof productFields>,
  ctx: MapContext,
): FillingMenu | null {
  const [first, ...rest] = mapLinks(fields.fillings, ctx, mapFilling);
  if (!first) return null;
  if (fields.maxFillings === undefined) {
    cmsLog.warn(
      `Product "${fields.name}": it has fillings but no “Most fillings”, so its fillings are not offered.`,
    );
    return null;
  }
  return { max: fields.maxFillings, options: [first, ...rest] };
}

const variantFields = z.object({
  label: text,
  priceInr: z.number().int().nonnegative().optional(),
  sku: z.string().optional(),
});

function mapVariant(entry: RawEntry): ProductVariant | null {
  const fields = parseFields(variantFields, entry, "product option");
  if (!fields) return null;
  return {
    id: entry.sys.id,
    label: fields.label,
    price:
      fields.priceInr === undefined ? null : rupeesToPaise(fields.priceInr),
    sku: fields.sku?.trim() || null,
  };
}

const collectionSummaryFields = z.object({ title: text, slug });

function mapCollectionSummary(entry: RawEntry): CollectionSummary | null {
  const parsed = collectionSummaryFields.safeParse(entry.fields);
  return parsed.success ? parsed.data : null;
}

/** Map a product, or log and return null if it can't be sold as entered. */
export function mapProduct(entry: RawEntry, ctx: MapContext): Product | null {
  if (!isType(entry, CONTENT_TYPE.product)) return null;
  const fields = parseFields(productFields, entry, "product");
  if (!fields) return null;
  const skip = (reason: string) => {
    cmsLog.skipped("product", refOf(entry), reason);
    return null;
  };

  const category = ctx.categoryById.get(fields.category.sys.id);
  if (!category) return skip("its category is not published");

  const priceOnRequest = fields.priceOnRequest ?? false;
  let price: number | null = null;
  if (!priceOnRequest) {
    if (fields.priceInr === undefined) {
      return skip("add a price, or tick “Price on request”");
    }
    price = rupeesToPaise(fields.priceInr);
  }

  let compareAtPrice: number | null = null;
  if (fields.compareAtPriceInr !== undefined && price !== null) {
    compareAtPrice = rupeesToPaise(fields.compareAtPriceInr);
    if (compareAtPrice <= price) {
      cmsLog.warn(
        `Product "${fields.name}": the “was” price is not higher than the price, so it is hidden.`,
      );
      compareAtPrice = null;
    }
  }

  const [firstImage, ...moreImages] = fields.images
    .map((link) => mapImage(ctx.resolve.asset(link)))
    .filter(nonNull);
  if (!firstImage) return skip("none of its images are published");

  return {
    id: entry.sys.id,
    name: fields.name,
    slug: fields.slug,
    category: summarise(category),
    collections: (fields.collections ?? [])
      .map((link) => ctx.resolve.entry(link))
      .filter(nonNull)
      .map(mapCollectionSummary)
      .filter(nonNull),
    shortDescription: fields.shortDescription?.trim() || null,
    description: fields.description ? toRichText(fields.description) : null,
    price,
    compareAtPrice,
    priceOnRequest,
    images: [firstImage, ...moreImages],
    contents: (fields.contents ?? [])
      .map((line) => line.trim())
      .filter(Boolean),
    minOrderQty: fields.minOrderQty ?? 1,
    leadTimeDays: fields.leadTimeDays ?? null,
    customisable: fields.customisable ?? false,
    availability: fields.availability,
    featured: fields.featured ?? false,
    variants: (fields.variants ?? [])
      .map((link) => ctx.resolve.entry(link))
      .filter(nonNull)
      .map(mapVariant)
      .filter(nonNull),
    fillings: mapFillingMenu(fields, ctx),
    food: mapFood(fields),
    countryOfOrigin:
      textOrNull(fields.countryOfOrigin) ?? DEFAULT_COUNTRY_OF_ORIGIN,
    seo: resolveSeo(fields.seo, ctx),
    createdAt: entry.sys.createdAt ?? null,
    updatedAt: entry.sys.updatedAt ?? null,
  };
}

/** Map a list of product entries, skipping invalid ones. */
export function mapProducts(
  entries: readonly RawEntry[],
  ctx: MapContext,
): Product[] {
  return entries.map((entry) => mapProduct(entry, ctx)).filter(nonNull);
}

// ---------------------------------------------------------------------------
// Collections

const collectionFields = z.object({
  title: text,
  slug,
  description: z.string().optional(),
  heroImage: linkSchema.optional(),
  products: z.array(linkSchema).optional(),
  seo: linkSchema.optional(),
});

export function mapCollectionCard(
  entry: RawEntry,
  ctx: MapContext,
): CollectionCard | null {
  if (!isType(entry, CONTENT_TYPE.collection)) return null;
  const fields = parseFields(collectionFields, entry, "collection");
  if (!fields) return null;
  return {
    title: fields.title,
    slug: fields.slug,
    description: fields.description?.trim() || null,
    heroImage: mapImage(ctx.resolve.asset(fields.heroImage)),
  };
}

export function mapCollection(
  entry: RawEntry,
  ctx: MapContext,
): Collection | null {
  const card = mapCollectionCard(entry, ctx);
  if (!card) return null;
  // Safe: mapCollectionCard already parsed these fields successfully.
  const fields = collectionFields.parse(entry.fields);
  return {
    ...card,
    id: entry.sys.id,
    products: mapLinks(fields.products, ctx, mapProduct),
    seo: resolveSeo(fields.seo, ctx),
  };
}

// ---------------------------------------------------------------------------
// Sections

const optionalText = z
  .string()
  .optional()
  .transform((value) => value?.trim() || null);

const tone = z.enum(["cream", "blush", "maroon", "plum"]).optional();

/**
 * Each section type's colour when the editor hasn't picked one (entries
 * made before the "Colour" field existed). Matches the defaults the
 * 0004 migration sets in Contentful.
 */
export const DEFAULT_SECTION_TONE: Record<SectionType, SectionTone> = {
  hero: "cream",
  productGrid: "cream",
  collectionGrid: "blush",
  story: "cream",
  testimonials: "blush",
  whatsAppCallout: "maroon",
  richText: "cream",
};

/** Typed into WhatsApp when the editor leaves "Pre-filled message" empty. */
export const DEFAULT_WHATSAPP_PREFILL =
  "Hello Ruhi, I would like to ask about an order.";

const heroFields = z.object({
  tone,
  eyebrow: optionalText,
  heading: text,
  body: optionalText,
  image: linkSchema.optional(),
  ctas: z.array(linkSchema).optional(),
});

const productGridFields = z.object({
  tone,
  eyebrow: optionalText,
  heading: text,
  source: z.enum(["featured", "category", "collection"]),
  sourceRef: linkSchema.optional(),
  limit: z.number().int().min(1).max(24).optional(),
});

const collectionGridFields = z.object({
  tone,
  eyebrow: optionalText,
  heading: text,
  collections: z.array(linkSchema).min(1),
});

const storyFields = z.object({
  tone,
  eyebrow: optionalText,
  heading: text,
  body: text,
  image: linkSchema.optional(),
  imageSide: z.enum(["left", "right"]).optional(),
});

const testimonialsFields = z.object({
  tone,
  heading: text,
  testimonials: z.array(linkSchema).min(1),
});

const whatsAppCalloutFields = z.object({
  tone,
  heading: text,
  body: optionalText,
  buttonLabel: text,
  prefillMessage: optionalText,
});

const richTextSectionFields = z.object({
  tone,
  heading: text,
  body: richTextDocumentSchema,
});

const testimonialFields = z.object({
  quote: text,
  name: text,
  place: optionalText,
});

function mapTestimonial(entry: RawEntry): Testimonial | null {
  const fields = parseFields(testimonialFields, entry, "testimonial");
  return fields && { id: entry.sys.id, ...fields };
}

/** Products per grid when the editor leaves "How many" empty. */
const DEFAULT_GRID_LIMIT = 8;

/** Blank lines separate paragraphs in long text fields. */
function paragraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Map a section entry. Product grids come back with `products: []`; the
 * caller fills them in one batched query per grid (see getPage).
 */
export function mapSection(entry: RawEntry, ctx: MapContext): Section | null {
  const id = entry.sys.id;
  const type = entry.sys.contentType.sys.id;

  switch (type) {
    case CONTENT_TYPE.sectionHero: {
      const f = parseFields(heroFields, entry, "hero section");
      if (!f) return null;
      return {
        type: "hero",
        id,
        tone: f.tone ?? DEFAULT_SECTION_TONE.hero,
        eyebrow: f.eyebrow,
        heading: f.heading,
        body: f.body,
        image: mapImage(ctx.resolve.asset(f.image)),
        links: mapLinks(f.ctas, ctx, mapLink).slice(0, 2),
      };
    }
    case CONTENT_TYPE.sectionProductGrid: {
      const f = parseFields(productGridFields, entry, "product grid");
      if (!f) return null;
      const base = {
        type: "productGrid" as const,
        id,
        tone: f.tone ?? DEFAULT_SECTION_TONE.productGrid,
        eyebrow: f.eyebrow,
        heading: f.heading,
        limit: f.limit ?? DEFAULT_GRID_LIMIT,
        products: [],
      };
      if (f.source === "featured")
        return { ...base, source: { kind: "featured" } };

      const target = ctx.resolve.entry(f.sourceRef);
      const wanted =
        f.source === "category"
          ? CONTENT_TYPE.category
          : CONTENT_TYPE.collection;
      const skip = () => {
        cmsLog.skipped(
          "product grid",
          refOf(entry),
          `“Show” is ${f.source}, so pick a published ${f.source} in “Which ${f.source}”`,
        );
        return null;
      };
      if (!target || !isType(target, wanted)) return skip();
      if (f.source === "category") {
        const category = ctx.categoryById.get(target.sys.id);
        if (!category) return skip();
        const { slug, path } = category;
        return { ...base, source: { kind: "category", slug, path: [...path] } };
      }
      const collection = mapCollectionSummary(target);
      if (!collection) return skip();
      return { ...base, source: { kind: "collection", slug: collection.slug } };
    }
    case CONTENT_TYPE.sectionCollectionGrid: {
      const f = parseFields(collectionGridFields, entry, "collection grid");
      if (!f) return null;
      return {
        type: "collectionGrid",
        id,
        tone: f.tone ?? DEFAULT_SECTION_TONE.collectionGrid,
        eyebrow: f.eyebrow,
        heading: f.heading,
        collections: mapLinks(f.collections, ctx, mapCollectionCard),
      };
    }
    case CONTENT_TYPE.sectionStory: {
      const f = parseFields(storyFields, entry, "story section");
      if (!f) return null;
      return {
        type: "story",
        id,
        tone: f.tone ?? DEFAULT_SECTION_TONE.story,
        eyebrow: f.eyebrow,
        heading: f.heading,
        body: paragraphs(f.body),
        image: mapImage(ctx.resolve.asset(f.image)),
        imageSide: f.imageSide ?? "left",
      };
    }
    case CONTENT_TYPE.sectionTestimonials: {
      const f = parseFields(testimonialsFields, entry, "testimonials section");
      if (!f) return null;
      return {
        type: "testimonials",
        id,
        tone: f.tone ?? DEFAULT_SECTION_TONE.testimonials,
        heading: f.heading,
        testimonials: mapLinks(f.testimonials, ctx, mapTestimonial),
      };
    }
    case CONTENT_TYPE.sectionWhatsAppCallout: {
      const f = parseFields(whatsAppCalloutFields, entry, "WhatsApp section");
      if (!f) return null;
      return {
        type: "whatsAppCallout",
        id,
        tone: f.tone ?? DEFAULT_SECTION_TONE.whatsAppCallout,
        heading: f.heading,
        body: f.body,
        buttonLabel: f.buttonLabel,
        prefillMessage: f.prefillMessage ?? DEFAULT_WHATSAPP_PREFILL,
      };
    }
    case CONTENT_TYPE.sectionRichText: {
      const f = parseFields(richTextSectionFields, entry, "text section");
      if (!f) return null;
      return {
        type: "richText",
        id,
        tone: f.tone ?? DEFAULT_SECTION_TONE.richText,
        heading: f.heading,
        body: toRichText(f.body),
      };
    }
    default:
      cmsLog.skipped(
        "section",
        refOf(entry),
        `the site can't show “${type}” sections yet`,
      );
      return null;
  }
}

// ---------------------------------------------------------------------------
// Pages and settings

const pageFields = z.object({
  title: text,
  slug,
  sections: z.array(linkSchema).optional(),
  seo: linkSchema.optional(),
});

export function mapPage(entry: RawEntry, ctx: MapContext): Page | null {
  if (!isType(entry, CONTENT_TYPE.page)) return null;
  const fields = parseFields(pageFields, entry, "page");
  if (!fields) return null;
  return {
    id: entry.sys.id,
    title: fields.title,
    slug: fields.slug,
    sections: mapLinks(fields.sections, ctx, mapSection),
    seo: resolveSeo(fields.seo, ctx),
  };
}

const siteSettingsFields = z.object({
  tagline: text,
  whatsappNumber: z
    .string()
    .regex(
      WHATSAPP_NUMBER_PATTERN,
      "Digits only with country code, e.g. 919812345678",
    ),
  deliveryNote: text,
  announcement: optionalText,
  announcementLink: linkSchema.optional(),
  instagramUrl: z.url().optional(),
  navLinks: z.array(linkSchema).optional(),
  footerLinkGroups: z.array(linkSchema).optional(),
  defaultSeo: linkSchema,
  // Checked one by one below: a typo here drops that one line, not the
  // whole settings entry (and with it the menu and footer).
  businessName: z.string().optional(),
  businessAddress: z.string().optional(),
  contactEmail: z.string().optional(),
  contactPhone: z.string().optional(),
  grievanceOfficerName: z.string().optional(),
  grievanceOfficerDesignation: z.string().optional(),
  grievanceOfficerEmail: z.string().optional(),
  grievanceOfficerPhone: z.string().optional(),
  fssaiNumber: z.string().optional(),
});

/** A settings value that must match `pattern`, or null (logged) if it doesn't. */
function checked(
  value: string | undefined,
  pattern: RegExp,
  label: string,
): string | null {
  const trimmed = textOrNull(value);
  if (trimmed === null) return null;
  if (pattern.test(trimmed)) return trimmed;
  cmsLog.warn(
    `Site settings: “${label}” doesn't look right (${trimmed}); left out.`,
  );
  return null;
}

function mapGrievanceOfficer(
  f: z.infer<typeof siteSettingsFields>,
): GrievanceOfficer | null {
  const name = textOrNull(f.grievanceOfficerName);
  const designation = textOrNull(f.grievanceOfficerDesignation);
  const email = checked(
    f.grievanceOfficerEmail,
    EMAIL_PATTERN,
    "Grievance officer · email",
  );
  const phone = checked(
    f.grievanceOfficerPhone,
    PHONE_PATTERN,
    "Grievance officer · phone",
  );
  if (name && designation && email) return { name, designation, email, phone };
  if (name || designation || email) {
    cmsLog.warn(
      "Site settings: the grievance officer needs a name, role and email; the footer line is hidden until all three are filled in.",
    );
  }
  return null;
}

export function mapSiteSettings(
  entry: RawEntry,
  ctx: MapContext,
): SiteSettings | null {
  if (!isType(entry, CONTENT_TYPE.siteSettings)) return null;
  const fields = parseFields(siteSettingsFields, entry, "site settings");
  if (!fields) return null;
  const defaultSeo = resolveSeo(fields.defaultSeo, ctx);
  if (!defaultSeo) {
    cmsLog.skipped(
      "site settings",
      refOf(entry),
      "publish its default SEO entry",
    );
    return null;
  }
  return {
    tagline: fields.tagline,
    whatsappNumber: fields.whatsappNumber,
    deliveryNote: fields.deliveryNote,
    announcement: fields.announcement,
    announcementLink: fields.announcement
      ? resolveLink(fields.announcementLink, ctx)
      : null,
    instagramUrl: fields.instagramUrl ?? null,
    navLinks: mapLinks(fields.navLinks, ctx, mapLink),
    footerLinkGroups: mapLinks(fields.footerLinkGroups, ctx, mapLinkGroup),
    defaultSeo,
    businessName: textOrNull(fields.businessName),
    businessAddress: (fields.businessAddress ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    contactEmail: checked(fields.contactEmail, EMAIL_PATTERN, "Contact email"),
    contactPhone: checked(fields.contactPhone, PHONE_PATTERN, "Contact phone"),
    grievanceOfficer: mapGrievanceOfficer(fields),
    fssaiNumber: checked(fields.fssaiNumber, FSSAI_PATTERN, "FSSAI number"),
  };
}

/**
 * The fields each mapper reads, by content type. A test checks these all
 * exist in the content model (scripts/contentful/migrations), so the model
 * and the code can't drift apart silently.
 */
export const FIELD_SCHEMAS = {
  [CONTENT_TYPE.seo]: seoFields,
  [CONTENT_TYPE.link]: linkFields,
  [CONTENT_TYPE.linkGroup]: linkGroupFields,
  [CONTENT_TYPE.category]: categoryFields,
  [CONTENT_TYPE.product]: productFields,
  [CONTENT_TYPE.productVariant]: variantFields,
  [CONTENT_TYPE.filling]: fillingFields,
  [CONTENT_TYPE.collection]: collectionFields,
  [CONTENT_TYPE.page]: pageFields,
  [CONTENT_TYPE.sectionHero]: heroFields,
  [CONTENT_TYPE.sectionProductGrid]: productGridFields,
  [CONTENT_TYPE.sectionCollectionGrid]: collectionGridFields,
  [CONTENT_TYPE.sectionStory]: storyFields,
  [CONTENT_TYPE.sectionTestimonials]: testimonialsFields,
  [CONTENT_TYPE.sectionWhatsAppCallout]: whatsAppCalloutFields,
  [CONTENT_TYPE.sectionRichText]: richTextSectionFields,
  [CONTENT_TYPE.testimonial]: testimonialFields,
  [CONTENT_TYPE.siteSettings]: siteSettingsFields,
} satisfies Record<ContentTypeId, z.ZodObject>;
