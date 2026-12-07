import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Category } from "../types";
import categoriesLoopJson from "./__fixtures__/categories-loop.json";
import categoriesJson from "./__fixtures__/categories.json";
import pageHomeJson from "./__fixtures__/page-home.json";
import productsJson from "./__fixtures__/products.json";
import siteSettingsJson from "./__fixtures__/site-settings.json";
import {
  buildCategoryTree,
  createMapContext,
  descendantIds,
  mapCategories,
  mapPage,
  mapProduct,
  mapProducts,
  mapSection,
  mapSiteSettings,
  rupeesToPaise,
} from "./mappers";
import { entryCollectionSchema, type EntryCollection } from "./raw";

// Fixtures are CDA /entries responses; parse them like the client does.
const load = (json: unknown): EntryCollection =>
  entryCollectionSchema.parse(json);

let errors: ReturnType<typeof vi.spyOn>;
let warnings: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  warnings = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

function categories(): Category[] {
  return mapCategories(load(categoriesJson));
}

function productsById() {
  const response = load(productsJson);
  const ctx = createMapContext(response, categories());
  return {
    response,
    ctx,
    product: (id: string) => {
      const entry = response.items.find((item) => item.sys.id === id);
      if (!entry) throw new Error(`fixture ${id} missing`);
      return mapProduct(entry, ctx);
    },
  };
}

describe("rupeesToPaise", () => {
  it("multiplies by 100", () => {
    expect(rupeesToPaise(1250)).toBe(125000);
    expect(rupeesToPaise(0)).toBe(0);
  });
});

describe("mapCategories", () => {
  it("builds each category's path from the top", () => {
    const bySlug = Object.fromEntries(categories().map((c) => [c.slug, c]));
    expect(bySlug.gifting?.path).toEqual(["gifting"]);
    expect(bySlug["thank-you-pouches"]?.path).toEqual([
      "gifting",
      "thank-you-pouches",
    ]);
    expect(bySlug["thank-you-pouches"]?.parent).toEqual({
      name: "Gifting",
      slug: "gifting",
      path: ["gifting"],
    });
    expect(bySlug.gifting?.parent).toBeNull();
    expect(bySlug.gifting?.image?.alt).toBe("Placeholder: gifting");
  });

  it("treats a category with an unpublished parent as top level", () => {
    const earrings = categories().find((c) => c.slug === "earrings");
    expect(earrings?.path).toEqual(["earrings"]);
  });

  it("skips an invalid category with a log naming it", () => {
    expect(categories().some((c) => c.name === "Bad Slug")).toBe(false);
    expect(errors).toHaveBeenCalledWith(
      expect.stringContaining('category "Bad Slug" (entry cat-bad)'),
    );
  });

  it("skips categories in a parent loop and keeps the rest", () => {
    const list = mapCategories(load(categoriesLoopJson));
    expect(list.map((c) => c.slug)).toEqual(["c"]);
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("loop"));
  });
});

describe("buildCategoryTree / descendantIds", () => {
  it("nests children under parents, sorted by order", () => {
    const tree = buildCategoryTree(categories());
    const gifting = tree.find((n) => n.slug === "gifting");
    expect(gifting?.children.map((c) => c.slug)).toEqual([
      "thank-you-pouches",
      "gift-boxes",
      "wedding-favours",
    ]);
  });

  it("collects a category and everything below it", () => {
    expect(descendantIds("cat-gifting", categories()).sort()).toEqual(
      ["cat-boxes", "cat-favours", "cat-gifting", "cat-pouches"].sort(),
    );
    expect(descendantIds("cat-pouches", categories())).toEqual(["cat-pouches"]);
    expect(descendantIds("nope", categories())).toEqual([]);
  });
});

describe("mapProduct", () => {
  it("maps a complete product, converting rupees to paise", () => {
    const product = productsById().product("prod-cashew");
    expect(product).toMatchObject({
      name: "Cashew Thank-you Pouch",
      slug: "cashew-thank-you-pouch",
      price: 35000,
      compareAtPrice: 39900,
      priceOnRequest: false,
      category: {
        slug: "thank-you-pouches",
        path: ["gifting", "thank-you-pouches"],
      },
      // The draft collection is left out.
      collections: [{ title: "Thank-you", slug: "thank-you" }],
      contents: ["100 g roasted cashews", "A handwritten card"],
      minOrderQty: 1,
      leadTimeDays: 1,
      customisable: true,
      availability: "inStock",
      featured: true,
      variants: [
        { id: "var-100", label: "100 g", price: null, sku: "RUHI-CP-100" },
        { id: "var-200", label: "200 g", price: 65000, sku: "RUHI-CP-200" },
      ],
      seo: { title: "Cashew Thank-you Pouch", noindex: false },
    });
    // Unpublished image dropped; URL made absolute; size kept.
    expect(product?.images).toEqual([
      {
        url: "https://images.ctfassets.net/fixturespace01/img-cashew-1/a1b2c3/img-cashew-1.png",
        width: 1200,
        height: 1500,
        alt: "Cashew thank-you pouch, tied with a maroon ribbon",
      },
      expect.objectContaining({ alt: "The pouch, opened" }),
    ]);
  });

  it("converts rich text to the site's tree", () => {
    expect(productsById().product("prod-cashew")?.description).toEqual([
      {
        type: "paragraph",
        children: [
          { type: "text", value: "Roasted Kerala cashews, " },
          { type: "text", value: "lightly salted", bold: true },
          { type: "text", value: ", in a cotton pouch tied by hand." },
        ],
      },
      {
        type: "heading",
        level: 3,
        children: [{ type: "text", value: "Inside" }],
      },
      {
        type: "list",
        ordered: false,
        items: [
          [{ type: "text", value: "100 g cashews" }],
          [{ type: "text", value: "A handwritten card", italic: true }],
        ],
      },
      {
        type: "paragraph",
        children: [
          { type: "text", value: "Read " },
          {
            type: "link",
            href: "/our-story",
            children: [{ type: "text", value: "our story" }],
          },
          { type: "text", value: " or " },
          // An unsafe URL becomes plain text.
          { type: "text", value: "this" },
          { type: "text", value: "." },
        ],
      },
    ]);
  });

  it("fills defaults when optional fields are missing", () => {
    expect(productsById().product("prod-choc")).toMatchObject({
      price: 42000,
      compareAtPrice: null,
      priceOnRequest: false,
      collections: [],
      shortDescription: null,
      description: null,
      contents: [],
      minOrderQty: 1,
      leadTimeDays: null,
      customisable: false,
      featured: false,
      variants: [],
      seo: null,
      images: [expect.objectContaining({ alt: "" })],
    });
  });

  it("gives a null price for price-on-request products", () => {
    expect(productsById().product("prod-favour")).toMatchObject({
      price: null,
      compareAtPrice: null,
      priceOnRequest: true,
      minOrderQty: 25,
    });
  });

  it("hides a compare-at price that isn't higher", () => {
    expect(productsById().product("prod-cmp")).toMatchObject({
      price: 125000,
      compareAtPrice: null,
      availability: "soldOut",
    });
    expect(warnings).toHaveBeenCalledWith(
      expect.stringContaining("Festive Box"),
    );
  });

  it.each([
    ["prod-noprice", "Rose Pouch", "add a price"],
    ["prod-draftcat", "Silk Scarf", "category is not published"],
    ["prod-badavail", "Gift Box", "availability"],
  ])("skips invalid %s with a clear log", (id, name, reason) => {
    expect(productsById().product(id)).toBeNull();
    expect(errors).toHaveBeenCalledWith(
      expect.stringMatching(
        new RegExp(`Skipped product "${name}" \\(entry ${id}\\):.*${reason}`),
      ),
    );
  });

  it("maps a list, leaving out only the invalid products", () => {
    const { response, ctx } = productsById();
    expect(mapProducts(response.items, ctx).map((p) => p.slug)).toEqual([
      "cashew-thank-you-pouch",
      "chocolate-thank-you-pouch",
      "wedding-favour-pouch",
      "festive-box",
    ]);
  });
});

describe("mapPage", () => {
  function home() {
    const response = load(pageHomeJson);
    const [entry] = response.items;
    if (!entry) throw new Error("fixture missing");
    return mapPage(entry, createMapContext(response, categories()));
  }

  it("maps sections in order, skipping unknown, invalid and draft ones", () => {
    const page = home();
    expect(page?.slug).toBe("home");
    expect(page?.seo?.title).toBe("Ruhi — Crafted with Soul");
    expect(page?.sections.map((s) => `${s.type}:${s.id}`)).toEqual([
      "hero:hero-home",
      "productGrid:grid-featured",
      "productGrid:grid-collection",
      "productGrid:grid-category",
      "collectionGrid:colgrid",
      "story:story-home",
      "testimonials:testimonials",
      "whatsAppCallout:wa",
    ]);
    expect(errors).toHaveBeenCalledWith(
      expect.stringContaining("“sectionVideo”"),
    );
    expect(errors).toHaveBeenCalledWith(
      expect.stringContaining('product grid "Broken"'),
    );
  });

  it("resolves hero link targets and drops a link with both targets", () => {
    const hero = home()?.sections[0];
    expect(hero).toMatchObject({
      type: "hero",
      eyebrow: "Crafted with Soul",
      image: { width: 1600, height: 1000 },
      links: [
        {
          label: "See the collection",
          target: { kind: "collection", slug: "thank-you" },
        },
        { label: "Our story", target: { kind: "page", slug: "our-story" } },
      ],
    });
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("exactly one"));
  });

  it("describes product grid sources by slug, with empty products to fill", () => {
    const grids = home()?.sections.filter((s) => s.type === "productGrid");
    expect(grids).toEqual([
      expect.objectContaining({
        source: { kind: "featured" },
        limit: 4,
        products: [],
      }),
      expect.objectContaining({
        source: { kind: "collection", slug: "thank-you" },
        limit: 8,
      }),
      expect.objectContaining({
        source: {
          kind: "category",
          slug: "thank-you-pouches",
          path: ["gifting", "thank-you-pouches"],
        },
      }),
    ]);
  });

  it("maps collection cards, story paragraphs, testimonials and the callout", () => {
    const sections = home()?.sections ?? [];
    expect(sections.find((s) => s.type === "collectionGrid")).toMatchObject({
      collections: [
        {
          title: "Thank-you",
          slug: "thank-you",
          description: "Small ways to say thank you.",
        },
      ],
    });
    expect(sections.find((s) => s.type === "story")).toMatchObject({
      body: ["We began with a simple wish.", "Every pouch is tied by hand."],
      imageSide: "right",
    });
    expect(sections.find((s) => s.type === "testimonials")).toMatchObject({
      testimonials: [
        {
          quote: "Everyone asked where the pouches were from.",
          name: "Anjali",
          place: "Kochi",
        },
      ],
    });
    expect(sections.find((s) => s.type === "whatsAppCallout")).toEqual({
      type: "whatsAppCallout",
      id: "wa",
      tone: "maroon",
      heading: "Order on WhatsApp",
      body: "Tell us what you need and when.",
      buttonLabel: "Message us",
      prefillMessage: "Hello Ruhi, I would like to order thank-you pouches.",
    });
  });

  it("gives each section its picked tone, or its type's default", () => {
    expect(home()?.sections.map((s) => `${s.type}:${s.tone}`)).toEqual([
      "hero:cream",
      "productGrid:cream",
      "productGrid:cream",
      "productGrid:cream",
      "collectionGrid:blush",
      "story:plum",
      "testimonials:blush",
      "whatsAppCallout:maroon",
    ]);
  });

  it("skips a section with a tone that isn't one of the four", () => {
    const entry = {
      sys: {
        id: "odd",
        type: "Entry" as const,
        contentType: { sys: { id: "sectionStory" } },
      },
      fields: { heading: "Hello", body: "Text.", tone: "gold" },
    };
    const ctx = createMapContext(load(pageHomeJson), categories());
    expect(mapSection(entry, ctx)).toBeNull();
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("tone"));
  });

  it("pre-fills the default WhatsApp message when the field is empty", () => {
    const entry = {
      sys: {
        id: "wa-plain",
        type: "Entry" as const,
        contentType: { sys: { id: "sectionWhatsAppCallout" } },
      },
      fields: { heading: "Talk to us", buttonLabel: "Message us" },
    };
    const ctx = createMapContext(load(pageHomeJson), categories());
    expect(mapSection(entry, ctx)).toMatchObject({
      prefillMessage: "Hello Ruhi, I would like to ask about an order.",
      tone: "maroon",
    });
  });
});

describe("mapSiteSettings", () => {
  it("maps settings and resolves nav link targets, dropping invalid ones", () => {
    const response = load(siteSettingsJson);
    const [entry] = response.items;
    if (!entry) throw new Error("fixture missing");
    const settings = mapSiteSettings(
      entry,
      createMapContext(response, categories()),
    );
    expect(settings).toMatchObject({
      tagline: "Crafted with Soul",
      whatsappNumber: "919812345678",
      announcement: null,
      announcementLink: null,
      instagramUrl: null,
      defaultSeo: {
        title: "Ruhi — Crafted with Soul",
        description: null,
        ogImage: { width: 1200 },
      },
    });
    expect(settings?.navLinks).toEqual([
      { label: "Shop", target: { kind: "url", url: "/shop" } },
      { label: "Collections", target: { kind: "url", url: "/collections" } },
      { label: "Our Story", target: { kind: "page", slug: "our-story" } },
      {
        label: "Pouches",
        target: { kind: "category", path: ["gifting", "thank-you-pouches"] },
      },
    ]);
  });

  it("maps footer link groups in order, keeping empty ones for the footer to hide", () => {
    const response = load(siteSettingsJson);
    const [entry] = response.items;
    if (!entry) throw new Error("fixture missing");
    const settings = mapSiteSettings(
      entry,
      createMapContext(response, categories()),
    );
    expect(settings?.footerLinkGroups).toEqual([
      {
        title: "Shop",
        links: [
          {
            label: "Pouches",
            target: {
              kind: "category",
              path: ["gifting", "thank-you-pouches"],
            },
          },
        ],
      },
      {
        title: "Ruhi",
        links: [
          { label: "Our Story", target: { kind: "page", slug: "our-story" } },
        ],
      },
      { title: "Help", links: [] },
      // Its only link fills in neither target, so it is dropped.
      { title: "Later", links: [] },
    ]);
  });

  it("keeps the announcement link only while there is an announcement", () => {
    const response = load(siteSettingsJson);
    const [entry] = response.items;
    if (!entry) throw new Error("fixture missing");
    const ctx = createMapContext(response, categories());
    const link = { sys: { type: "Link", linkType: "Entry", id: "nav-story" } };
    const withText = mapSiteSettings(
      {
        ...entry,
        fields: {
          ...entry.fields,
          announcement: "  Orders for Onam close on Friday.  ",
          announcementLink: link,
        },
      },
      ctx,
    );
    expect(withText).toMatchObject({
      announcement: "Orders for Onam close on Friday.",
      announcementLink: {
        label: "Our Story",
        target: { kind: "page", slug: "our-story" },
      },
    });
    const withoutText = mapSiteSettings(
      { ...entry, fields: { ...entry.fields, announcementLink: link } },
      ctx,
    );
    expect(withoutText?.announcementLink).toBeNull();
  });

  it("treats missing footer groups as none", () => {
    const response = load(siteSettingsJson);
    const [entry] = response.items;
    if (!entry) throw new Error("fixture missing");
    const fields = { ...entry.fields };
    delete fields.footerLinkGroups;
    const settings = mapSiteSettings(
      { ...entry, fields },
      createMapContext(response, categories()),
    );
    expect(settings?.footerLinkGroups).toEqual([]);
  });

  it("rejects a WhatsApp number with a +", () => {
    const response = load(siteSettingsJson);
    const [entry] = response.items;
    if (!entry) throw new Error("fixture missing");
    const bad = {
      ...entry,
      fields: { ...entry.fields, whatsappNumber: "+919812345678" },
    };
    expect(
      mapSiteSettings(bad, createMapContext(response, categories())),
    ).toBeNull();
    expect(errors).toHaveBeenCalledWith(
      expect.stringContaining("whatsappNumber"),
    );
  });
});

describe("mapSiteSettings · business details", () => {
  function settingsWith(extra: Record<string, unknown>) {
    const response = load(siteSettingsJson);
    const [entry] = response.items;
    if (!entry) throw new Error("fixture missing");
    return mapSiteSettings(
      { ...entry, fields: { ...entry.fields, ...extra } },
      createMapContext(response, categories()),
    );
  }

  const officer = {
    grievanceOfficerName: "Anjali Menon",
    grievanceOfficerDesignation: "Proprietor",
    grievanceOfficerEmail: "care@example.com",
  };

  it("leaves every detail empty until it is filled in", () => {
    expect(settingsWith({})).toMatchObject({
      businessName: null,
      businessAddress: [],
      contactEmail: null,
      contactPhone: null,
      grievanceOfficer: null,
      fssaiNumber: null,
    });
  });

  it("maps the business, splitting the address into lines", () => {
    expect(
      settingsWith({
        businessName: " Ruhi ",
        businessAddress: "12 Rose Street\n\n Kochi 682001 \n",
        contactEmail: "hello@example.com",
        contactPhone: "+91 98123 45678",
        fssaiNumber: "12345678901234",
        ...officer,
        grievanceOfficerPhone: "+91 98123 45678",
      }),
    ).toMatchObject({
      businessName: "Ruhi",
      businessAddress: ["12 Rose Street", "Kochi 682001"],
      contactEmail: "hello@example.com",
      contactPhone: "+91 98123 45678",
      fssaiNumber: "12345678901234",
      grievanceOfficer: {
        name: "Anjali Menon",
        designation: "Proprietor",
        email: "care@example.com",
        phone: "+91 98123 45678",
      },
    });
  });

  it("keeps the grievance officer without a phone, but not without an email", () => {
    expect(settingsWith(officer)?.grievanceOfficer).toMatchObject({
      phone: null,
    });
    const partial = settingsWith({ ...officer, grievanceOfficerEmail: "" });
    expect(partial?.grievanceOfficer).toBeNull();
    expect(warnings).toHaveBeenCalledWith(
      expect.stringContaining("grievance officer"),
    );
  });

  it("drops a bad value with a log, keeping the rest of the settings", () => {
    const settings = settingsWith({
      fssaiNumber: "1234",
      contactEmail: "not an email",
    });
    expect(settings).toMatchObject({
      tagline: "Crafted with Soul",
      fssaiNumber: null,
      contactEmail: null,
    });
    expect(warnings).toHaveBeenCalledWith(
      expect.stringContaining("FSSAI number"),
    );
  });
});

describe("mapProduct · food details", () => {
  function productWith(extra: Record<string, unknown>) {
    const { response, ctx } = productsById();
    const entry = response.items.find((item) => item.sys.id === "prod-cashew");
    if (!entry) throw new Error("fixture missing");
    return mapProduct({ ...entry, fields: { ...entry.fields, ...extra } }, ctx);
  }

  it("has no food details unless it contains food, and is made in India by default", () => {
    expect(productWith({ ingredients: "Cashews" })).toMatchObject({
      food: null,
      countryOfOrigin: "India",
    });
  });

  it("maps the label details of a food product", () => {
    expect(
      productWith({
        isFood: true,
        ingredients: " Cashews (98%), salt ",
        allergens: "Contains cashew.",
        vegMark: "veg",
        bestBefore: "Best within 30 days",
        countryOfOrigin: "Sri Lanka",
      }),
    ).toMatchObject({
      food: {
        ingredients: "Cashews (98%), salt",
        allergens: "Contains cashew.",
        vegMark: "veg",
        bestBefore: "Best within 30 days",
      },
      countryOfOrigin: "Sri Lanka",
    });
  });

  it("shows no veg mark for “none” and leaves empty details null", () => {
    expect(productWith({ isFood: true, vegMark: "none" })?.food).toEqual({
      ingredients: null,
      allergens: null,
      vegMark: null,
      bestBefore: null,
    });
    expect(
      productWith({ isFood: true, vegMark: "nonVeg" })?.food?.vegMark,
    ).toBe("nonVeg");
  });
});

describe("mapProduct · fillings", () => {
  const link = (id: string) => ({
    sys: { type: "Link", linkType: "Entry", id },
  });
  const filling = (id: string, fields: Record<string, unknown>) => ({
    sys: { id, type: "Entry", contentType: { sys: { id: "filling" } } },
    fields,
  });
  const fillings = [
    filling("fill-cashew", {
      name: "Roasted cashews",
      description: " 50 g ",
      priceInr: 90,
      vegMark: "veg",
      allergens: "Contains cashew.",
    }),
    filling("fill-card", { name: "A card", priceInr: 0, vegMark: "none" }),
    filling("fill-dates", { name: "Dates", priceInr: 60, soldOut: true }),
    // No price: skipped with a log.
    filling("fill-bad", { name: "Mystery" }),
  ];

  function productWith(extra: Record<string, unknown>) {
    const json = structuredClone(productsJson) as {
      includes: { Entry: unknown[] };
    };
    json.includes.Entry.push(...fillings);
    const response = load(json);
    const ctx = createMapContext(response, categories());
    const entry = response.items.find((item) => item.sys.id === "prod-cashew");
    if (!entry) throw new Error("fixture missing");
    return mapProduct({ ...entry, fields: { ...entry.fields, ...extra } }, ctx);
  }

  it("has none for an ordinary product", () => {
    expect(productWith({})?.fillings).toBeNull();
  });

  it("maps the fillings in the editor's order, in paise, leaving out invalid ones", () => {
    const product = productWith({
      fillings: ["fill-dates", "fill-bad", "fill-cashew", "fill-card"].map(
        link,
      ),
      maxFillings: 4,
    });
    expect(product?.fillings).toEqual({
      max: 4,
      options: [
        {
          id: "fill-dates",
          name: "Dates",
          description: null,
          image: null,
          price: 6000,
          soldOut: true,
          vegMark: null,
          allergens: null,
        },
        {
          id: "fill-cashew",
          name: "Roasted cashews",
          description: "50 g",
          image: null,
          price: 9000,
          soldOut: false,
          vegMark: "veg",
          allergens: "Contains cashew.",
        },
        expect.objectContaining({ id: "fill-card", price: 0, vegMark: null }),
      ],
    });
    expect(errors).toHaveBeenCalledWith(
      expect.stringContaining('Skipped filling "Mystery"'),
    );
  });

  it("offers no fillings without a most, and says so", () => {
    const product = productWith({ fillings: [link("fill-cashew")] });
    expect(product).not.toBeNull();
    expect(product?.fillings).toBeNull();
    expect(warnings).toHaveBeenCalledWith(
      expect.stringContaining("no “Most fillings”"),
    );
  });

  it("offers no fillings when none of them is published", () => {
    expect(
      productWith({ fillings: [link("fill-gone")], maxFillings: 2 })?.fillings,
    ).toBeNull();
  });
});

describe("mapSection · text", () => {
  const entry = (fields: Record<string, unknown>) => ({
    sys: {
      id: "text-1",
      type: "Entry" as const,
      contentType: { sys: { id: "sectionRichText" } },
    },
    fields,
  });
  const ctx = () =>
    createMapContext({ total: 0, skip: 0, limit: 0, items: [] }, categories());
  const body = {
    nodeType: "document",
    content: [
      {
        nodeType: "heading-2",
        content: [{ nodeType: "text", value: "Where we deliver" }],
      },
      {
        nodeType: "paragraph",
        content: [{ nodeType: "text", value: "Kochi and Thrissur." }],
      },
    ],
  };

  it("maps a heading and its text, cream by default", () => {
    expect(mapSection(entry({ heading: "Shipping", body }), ctx())).toEqual({
      type: "richText",
      id: "text-1",
      tone: "cream",
      heading: "Shipping",
      body: [
        {
          type: "heading",
          level: 3,
          children: [{ type: "text", value: "Where we deliver" }],
        },
        {
          type: "paragraph",
          children: [{ type: "text", value: "Kochi and Thrissur." }],
        },
      ],
    });
  });

  it("skips a text section without its text", () => {
    expect(mapSection(entry({ heading: "Shipping" }), ctx())).toBeNull();
    expect(errors).toHaveBeenCalledWith(
      expect.stringContaining("text section"),
    );
  });
});
