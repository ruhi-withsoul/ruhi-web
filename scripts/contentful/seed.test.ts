import type { IFieldOptions } from "contentful-migration";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildCategoryTree,
  createMapContext,
  mapCategories,
  mapPage,
  mapProducts,
  mapSiteSettings,
} from "../../src/lib/cms/contentful/mappers.ts";
import { entryCollectionSchema } from "../../src/lib/cms/contentful/raw.ts";
import { contentModel } from "./model-recorder.ts";
import { resolveLink } from "../../src/lib/routes.ts";
import { seedAsCda } from "./seed/cda.ts";
import { seedContent, type FieldValue } from "./seed/content.ts";
import { FILL_MARKER } from "./seed/policies.ts";

const { assets, entries } = seedContent("919812345678");
const model = contentModel();

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

/** Check one value against a field's Contentful validations. */
function problems(field: IFieldOptions, value: FieldValue): string[] {
  const out: string[] = [];
  const items = Array.isArray(value) ? value : [value];
  for (const v of field.validations ?? []) {
    if (v.size?.max !== undefined) {
      const length =
        typeof value === "string" || Array.isArray(value) ? value.length : 0;
      if (length > v.size.max) out.push(`longer than ${v.size.max}`);
    }
    if (v.in && !(v.in as unknown[]).includes(value))
      out.push(`not one of ${v.in.join(", ")}`);
    if (
      v.regexp &&
      typeof value === "string" &&
      !new RegExp(v.regexp.pattern).test(value)
    ) {
      out.push(`doesn't match ${String(v.regexp.pattern)}`);
    }
    if (v.range && typeof value === "number") {
      if (v.range.min !== undefined && value < v.range.min)
        out.push(`below ${v.range.min}`);
      if (v.range.max !== undefined && value > v.range.max)
        out.push(`above ${v.range.max}`);
    }
  }
  // Array item validations (e.g. which content types a reference may point to).
  for (const v of field.items?.validations ?? []) {
    if (!v.linkContentType) continue;
    for (const item of items) {
      if (typeof item === "object" && "ref" in item) {
        const target = entries.find((e) => e.id === item.ref);
        if (!target || !v.linkContentType.includes(target.contentType))
          out.push(`links to ${item.ref}`);
      }
    }
  }
  return out;
}

describe("seed content", () => {
  it("only fills fields the model has, with valid values, and every required one", () => {
    const found: string[] = [];
    for (const entry of entries) {
      const fields = model.get(entry.contentType)?.fields;
      expect(fields, entry.contentType).toBeDefined();
      for (const [id, field] of fields ?? []) {
        const value = entry.fields[id];
        if (value === undefined) {
          if (field.required) found.push(`${entry.id}.${id}: required`);
          continue;
        }
        found.push(
          ...problems(field, value).map((p) => `${entry.id}.${id}: ${p}`),
        );
      }
      for (const id of Object.keys(entry.fields)) {
        if (!fields?.has(id)) found.push(`${entry.id}.${id}: not in the model`);
      }
    }
    expect(found).toEqual([]);
  });

  it("has unique IDs within Contentful's limits", () => {
    const ids = [...entries.map((e) => e.id), ...assets.map((a) => a.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-zA-Z0-9._-]{1,64}$/);
  });

  it("is about ten products with mixed availability and one price-on-request favour", () => {
    const products = entries.filter((e) => e.contentType === "product");
    expect(products.length).toBe(10);
    expect(new Set(products.map((p) => p.fields.availability))).toEqual(
      new Set(["inStock", "madeToOrder", "soldOut"]),
    );
    const onRequest = products.filter((p) => p.fields.priceOnRequest === true);
    expect(onRequest.map((p) => [p.fields.slug, p.fields.minOrderQty])).toEqual(
      [["wedding-favour-pouch", 25]],
    );
  });

  it("leaves the policy pages and Contact details as drafts for review", () => {
    const drafts = entries.filter((e) => e.draft).map((e) => e.id);
    expect(drafts.sort()).toEqual(
      [
        "seed-page-privacy",
        "seed-page-returns-and-refunds",
        "seed-page-shipping-and-delivery",
        "seed-page-terms",
        "seed-section-contact-details",
        "seed-section-policy-privacy",
        "seed-section-policy-returns-and-refunds",
        "seed-section-policy-shipping-and-delivery",
        "seed-section-policy-terms",
      ].sort(),
    );
  });

  it("only puts “[to fill: …]” markers in drafts, so none can go live", () => {
    for (const entry of entries) {
      const marked = JSON.stringify(entry.fields).includes(FILL_MARKER);
      if (marked) expect(entry.draft, entry.id).toBe(true);
    }
  });

  it("never says “gift shop” and uses at most one exclamation mark per page", () => {
    const text = JSON.stringify(entries);
    expect(text).not.toMatch(/gift shop/i);
    expect(text.match(/!/g) ?? []).toHaveLength(0);
  });
});

describe("seed content through the site's mappers", () => {
  const { entries: cdaEntries, assets: cdaAssets } = seedAsCda("919812345678");
  const response = (type: string) =>
    entryCollectionSchema.parse({
      total: 0,
      skip: 0,
      limit: 1000,
      items: cdaEntries.filter((e) => e.sys.contentType.sys.id === type),
      includes: { Entry: cdaEntries, Asset: cdaAssets },
    });

  const categories = mapCategories(response("category"));

  it("builds Gifting › Thank-you Pouches, Gift Boxes, Wedding Favours", () => {
    const tree = buildCategoryTree(categories);
    expect(
      tree.map((n) => [n.slug, n.children.map((c) => c.path.join("/"))]),
    ).toEqual([
      [
        "gifting",
        [
          "gifting/thank-you-pouches",
          "gifting/gift-boxes",
          "gifting/wedding-favours",
        ],
      ],
    ]);
  });

  it("maps every product without skipping any", () => {
    const products = response("product");
    const mapped = mapProducts(
      products.items,
      createMapContext(products, categories),
    );
    expect(mapped).toHaveLength(10);
    expect(errors).not.toHaveBeenCalled();
    const pouch = mapped.find((p) => p.slug === "fill-your-own-pouch");
    expect(pouch?.fillings?.max).toBe(3);
    expect(pouch?.fillings?.options).toHaveLength(7);
    expect(
      pouch?.fillings?.options.filter((f) => f.soldOut).map((f) => f.name),
    ).toEqual(["Pistachios"]);
    expect(pouch?.fillings?.options[0]?.image).not.toBeNull();
    expect(mapped.find((p) => p.slug === "the-ruhi-box")).toMatchObject({
      price: 125000,
      compareAtPrice: 140000,
    });
  });

  it("maps the home page sections in order", () => {
    const pages = response("page");
    const home = pages.items.find((p) => p.fields.slug === "home");
    if (!home) throw new Error("no home page");
    const page = mapPage(home, createMapContext(pages, categories));
    expect(page?.sections.map((s) => s.type)).toEqual([
      "hero",
      "productGrid",
      "collectionGrid",
      "story",
      "whatsAppCallout",
    ]);
    expect(errors).not.toHaveBeenCalled();
  });

  it("maps site settings with the five nav links and three footer groups", () => {
    const settings = response("siteSettings");
    const [entry] = settings.items;
    if (!entry) throw new Error("no settings");
    const mapped = mapSiteSettings(
      entry,
      createMapContext(settings, categories),
    );
    expect(mapped?.navLinks.map(resolveLink)).toEqual([
      { label: "Shop", href: "/shop", external: false },
      { label: "Collections", href: "/collections", external: false },
      { label: "Weddings", href: "/enquire", external: false },
      { label: "Our Story", href: "/our-story", external: false },
      { label: "Contact", href: "/contact", external: false },
    ]);
    expect(
      mapped?.footerLinkGroups.map((g) => [
        g.title,
        g.links.map((l) => resolveLink(l).href),
      ]),
    ).toEqual([
      [
        "Shop",
        [
          "/shop/gifting/thank-you-pouches",
          "/shop/gifting/gift-boxes",
          "/shop/gifting/wedding-favours",
          "/enquire",
        ],
      ],
      ["Ruhi", ["/our-story", "/contact"]],
      [
        "Help",
        [
          "/shipping-and-delivery",
          "/returns-and-refunds",
          "/privacy",
          "/terms",
        ],
      ],
    ]);
    expect(mapped?.businessName).toBe("Ruhi");
    // Facts only the owner knows are left empty, so nothing is made up.
    expect(mapped).toMatchObject({
      businessAddress: [],
      contactEmail: null,
      grievanceOfficer: null,
      fssaiNumber: null,
    });
    expect(errors).not.toHaveBeenCalled();
  });

  it("backfills only fields that later migrations added", () => {
    const withBackfill = entries.filter((e) => e.backfill);
    const byType = new Map(
      withBackfill.map((e) => [e.contentType, e.backfill]),
    );
    expect(Object.fromEntries(byType)).toEqual({
      siteSettings: ["footerLinkGroups", "businessName"],
      linkGroup: ["links"],
      sectionHero: ["tone"],
      sectionProductGrid: ["tone"],
      sectionCollectionGrid: ["tone"],
      sectionStory: ["tone"],
      sectionWhatsAppCallout: ["tone", "prefillMessage"],
    });
    // Every seeded section names its tone, so backfills fill something.
    for (const entry of entries.filter((e) => e.id.startsWith("seed-section")))
      expect(entry.fields.tone, entry.id).toBeDefined();
    for (const entry of withBackfill) {
      const migrated = contentModel().get(entry.contentType)?.fields;
      for (const field of entry.backfill ?? []) {
        expect(migrated?.has(field), `${entry.id}.${field}`).toBe(true);
      }
    }
  });

  it("maps each policy page to one text section headed by its title", () => {
    const pages = response("page");
    const ctx = createMapContext(pages, categories);
    for (const slug of [
      "shipping-and-delivery",
      "returns-and-refunds",
      "privacy",
      "terms",
    ]) {
      const entry = pages.items.find((p) => p.fields.slug === slug);
      if (!entry) throw new Error(`no ${slug} page`);
      const page = mapPage(entry, ctx);
      const [section, ...rest] = page?.sections ?? [];
      expect(rest, slug).toEqual([]);
      expect(section?.type, slug).toBe("richText");
      if (section?.type !== "richText") continue;
      expect(section.heading).toBe(page?.title);
      expect(section.body.some((b) => b.type === "heading")).toBe(true);
    }
    expect(errors).not.toHaveBeenCalled();
  });

  it("starts the Contact page with its details, then the WhatsApp band", () => {
    const pages = response("page");
    const entry = pages.items.find((p) => p.fields.slug === "contact");
    if (!entry) throw new Error("no contact page");
    const page = mapPage(entry, createMapContext(pages, categories));
    expect(page?.sections.map((s) => s.type)).toEqual([
      "richText",
      "whatsAppCallout",
    ]);
  });

  it("gives every sample product food details and a country of origin", () => {
    const products = response("product");
    const mapped = mapProducts(
      products.items,
      createMapContext(products, categories),
    );
    for (const product of mapped) {
      expect(product.countryOfOrigin, product.slug).toBe("India");
      expect(product.food, product.slug).toMatchObject({ vegMark: "veg" });
      expect(product.food?.allergens, product.slug).toMatch(/^Contains/);
    }
  });

  it("gives the home page a calm rhythm and no testimonials", () => {
    const pages = response("page");
    const home = pages.items.find((p) => p.fields.slug === "home");
    if (!home) throw new Error("no home page");
    const page = mapPage(home, createMapContext(pages, categories));
    expect(page?.sections.map((s) => s.tone)).toEqual([
      "cream",
      "cream",
      "blush",
      "cream",
      "maroon",
    ]);
    expect(entries.some((e) => e.contentType === "testimonial")).toBe(false);
  });
});
