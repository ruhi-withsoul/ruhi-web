import { CONTENT_TYPE } from "../../../src/lib/cms/contentful/content-types.ts";
import { contactDetailsBody, policySeeds } from "./policies.ts";
import { paragraphs, type RichTextDocument } from "./rich-text.ts";

/**
 * Starter content for a fresh space. Copy follows the voice rules in
 * docs/agents/brand.md (Voice): short, warm, names the thing, says thank you plainly.
 * Prices are whole rupees, as editors type them. Every image is a
 * generated placeholder (see placeholder.ts): no stock photos.
 *
 * IDs are fixed so the seed can run again without making duplicates.
 */

export type Ref = { ref: string };
type AssetRef = { asset: string };
export type FieldValue =
  | string
  | number
  | boolean
  | string[]
  | Ref
  | AssetRef
  | (Ref | AssetRef)[]
  | RichTextDocument;

export type SeedEntry = {
  id: string;
  contentType: string;
  fields: Record<string, FieldValue | undefined>;
  /**
   * Fields added by a later migration. On a space seeded before that, the
   * seed fills these in on the existing entry, but only while they are empty.
   */
  backfill?: string[];
  /**
   * Created but never published by the seed: content for the owner to
   * review first (policy pages). The fixture CMS shows drafts, like a preview.
   */
  draft?: boolean;
};

export type SeedAsset = {
  id: string;
  title: string;
  /** Becomes the image's alt text on the site. */
  description: string;
  /** Text drawn on the placeholder. */
  label: string;
  width: number;
  height: number;
};

const ref = (id: string): Ref => ({ ref: id });

/**
 * The ways to the wedding and large-order enquiry (/enquire, not a CMS
 * page): in the menu and in the footer's Shop column. Shared with
 * add-enquiry-links.ts, which adds them to a space seeded before.
 */
export const ENQUIRY_NAV_LINK = {
  id: "nav-weddings",
  label: "Weddings",
  url: "/enquire",
} as const;
export const ENQUIRY_FOOTER_LINK = {
  id: "footer-enquire",
  label: "Weddings and large orders",
  url: "/enquire",
} as const;
const asset = (id: string): AssetRef => ({ asset: id });

// --- Images ------------------------------------------------------------

const PORTRAIT = { width: 1200, height: 1500 }; // 4:5: product, story and hero photos
const BANNER = { width: 1600, height: 900 }; // collection header
const SHARE = { width: 1200, height: 630 }; // link previews
const SQUARE = { width: 600, height: 600 }; // filling thumbnails

const assets: SeedAsset[] = [];

/** Register a placeholder image and return its ID. */
function image(
  id: string,
  label: string,
  size: { width: number; height: number },
): string {
  assets.push({
    id: `seed-img-${id}`,
    title: `Placeholder · ${label}`,
    description: `Placeholder image for ${label}`,
    label,
    ...size,
  });
  return `seed-img-${id}`;
}

// --- Categories --------------------------------------------------------

type CategorySeed = {
  slug: string;
  name: string;
  description: string;
  parent?: string;
  order: number;
};

const categories: CategorySeed[] = [
  {
    slug: "gifting",
    name: "Gifting",
    description:
      "Small things, made with care, for the moments you want to say thank you.",
    order: 1,
  },
  {
    slug: "thank-you-pouches",
    name: "Thank-you Pouches",
    description:
      "A hand-tied pouch, filled as you choose. For teachers, neighbours and the friend who showed up.",
    parent: "gifting",
    order: 1,
  },
  {
    slug: "gift-boxes",
    name: "Gift Boxes",
    description:
      "Boxes filled with the things you choose, and ribboned. For the bigger thank-yous.",
    parent: "gifting",
    order: 2,
  },
  {
    slug: "wedding-favours",
    name: "Wedding Favours",
    description:
      "Favours for your guests, made to order with your names and date.",
    parent: "gifting",
    order: 3,
  },
];

const categoryId = (slug: string) => `seed-category-${slug}`;

// --- Products ----------------------------------------------------------

type ProductSeed = {
  slug: string;
  name: string;
  category: string;
  collections: string[];
  shortDescription: string;
  description: string[];
  priceInr?: number;
  compareAtPriceInr?: number;
  priceOnRequest?: boolean;
  contents: string[];
  minOrderQty?: number;
  leadTimeDays?: number;
  customisable?: boolean;
  availability: "inStock" | "madeToOrder" | "soldOut";
  featured?: boolean;
  variants?: { id: string; label: string; priceInr?: number; sku: string }[];
  /** More views after the main image, for the product gallery. */
  moreViews?: string[];
  /** Label details. Sample wording: real products need their real labels. */
  food?: { ingredients: string; allergens: string; bestBefore: string };
  /** Fill your own: filling slugs (see `fillings`), in picker order. */
  fillings?: string[];
  maxFillings?: number;
};

const CASHEW_LABEL = {
  ingredients: "Cashews (98%), salt, sunflower oil",
  allergens: "Contains cashew (a tree nut).",
  bestBefore: "Best within 30 days",
};
const CHOCOLATE_LABEL = {
  ingredients:
    "Chocolate (sugar, cocoa solids, cocoa butter, milk solids, emulsifier: soy lecithin), cardamom",
  allergens: "Contains milk and soy. Made where nuts are handled.",
  bestBefore: "Best within 21 days",
};
const BOX_LABEL = {
  ingredients: `${CHOCOLATE_LABEL.ingredients}; ${CASHEW_LABEL.ingredients}`,
  allergens: "Contains milk, soy and cashew (a tree nut).",
  bestBefore: "Best within 21 days",
};

const FILL_YOUR_OWN_LABEL = {
  ingredients: "What you choose. Each filling lists what is in it.",
  allergens:
    "Contains what you choose; each filling names its allergens. Made where nuts, milk and soy are handled.",
  bestBefore: "Best within 21 days",
};

// --- Fillings ----------------------------------------------------------

type FillingSeed = {
  slug: string;
  name: string;
  description: string;
  priceInr: number;
  soldOut?: boolean;
  allergens?: string;
};

const fillings: FillingSeed[] = [
  {
    slug: "roasted-cashews",
    name: "Roasted cashews",
    description: "50 g, lightly salted",
    priceInr: 90,
    allergens: "Contains cashew (a tree nut).",
  },
  {
    slug: "almonds",
    name: "Almonds",
    description: "50 g, roasted",
    priceInr: 110,
    allergens: "Contains almond (a tree nut).",
  },
  {
    slug: "dates",
    name: "Dates",
    description: "Four soft dates",
    priceInr: 60,
  },
  {
    slug: "cardamom-chocolates",
    name: "Cardamom chocolates",
    description: "Three, made by hand",
    priceInr: 75,
    allergens: "Contains milk and soy.",
  },
  {
    slug: "dark-chocolates",
    name: "Dark chocolates",
    description: "Three, made by hand",
    priceInr: 75,
    allergens: "Contains soy.",
  },
  {
    slug: "pistachios",
    name: "Pistachios",
    description: "50 g, roasted",
    priceInr: 140,
    soldOut: true,
    allergens: "Contains pistachio (a tree nut).",
  },
  {
    slug: "rose-petals",
    name: "Dried rose petals",
    description: "A fragrant scatter",
    priceInr: 30,
  },
];

const fillingId = (slug: string) => `seed-filling-${slug}`;
const ALL_FILLINGS = fillings.map((f) => f.slug);

const products: ProductSeed[] = [
  {
    slug: "cashew-thank-you-pouch",
    food: CASHEW_LABEL,
    name: "Cashew Thank-you Pouch",
    category: "thank-you-pouches",
    collections: ["thank-you"],
    shortDescription: "Roasted Kerala cashews in a cotton pouch, tied by hand.",
    description: [
      "Whole Kerala cashews, slow-roasted and lightly salted, in a cotton pouch tied with ribbon.",
      "A small way to say thank you. We add a card with your words, written by hand.",
    ],
    priceInr: 350,
    contents: [
      "100 g roasted Kerala cashews",
      "A handwritten thank-you card",
      "Cotton pouch with ribbon",
    ],
    leadTimeDays: 1,
    customisable: true,
    availability: "inStock",
    featured: true,
    variants: [
      { id: "cashew-100g", label: "100 g", sku: "RUHI-CTP-100" },
      { id: "cashew-200g", label: "200 g", priceInr: 650, sku: "RUHI-CTP-200" },
    ],
    moreViews: ["the cashews"],
  },
  {
    slug: "chocolate-thank-you-pouch",
    food: CHOCOLATE_LABEL,
    name: "Chocolate Thank-you Pouch",
    category: "thank-you-pouches",
    collections: ["thank-you"],
    shortDescription:
      "Six handmade chocolates and a card, in a pouch tied by hand.",
    description: [
      "Six small-batch chocolates: dark, milk and one with cardamom.",
      "Packed on the day we send them, so they arrive as they should.",
    ],
    priceInr: 420,
    contents: ["6 handmade chocolates", "A handwritten thank-you card"],
    leadTimeDays: 1,
    customisable: true,
    availability: "inStock",
    featured: true,
  },
  {
    slug: "rose-and-cashew-pouch",
    food: {
      ...CASHEW_LABEL,
      ingredients: "Cashews (95%), dried rose petals, salt, sunflower oil",
    },
    name: "Rose and Cashew Pouch",
    category: "thank-you-pouches",
    collections: ["thank-you"],
    shortDescription:
      "Roasted cashews with dried rose petals. Quiet and fragrant.",
    description: [
      "Roasted cashews with a scatter of dried rose petals, in a blush cotton pouch.",
      "We make these to order, so allow us two days.",
    ],
    priceInr: 450,
    contents: [
      "75 g roasted cashews",
      "Dried rose petals",
      "A handwritten thank-you card",
    ],
    leadTimeDays: 2,
    availability: "madeToOrder",
  },
  {
    slug: "the-ruhi-box",
    food: BOX_LABEL,
    name: "The Ruhi Box",
    category: "gift-boxes",
    collections: ["thank-you"],
    shortDescription:
      "Chocolates and cashews in a keepsake box. Our thank you, in full.",
    description: [
      "Twelve handmade chocolates and a pouch of roasted cashews, in a box you will want to keep.",
      "Tied with ribbon, with a card written by hand.",
    ],
    priceInr: 1250,
    compareAtPriceInr: 1400,
    contents: [
      "12 handmade chocolates",
      "200 g roasted Kerala cashews",
      "A handwritten card",
      "Keepsake box with ribbon",
    ],
    leadTimeDays: 1,
    customisable: true,
    availability: "inStock",
    featured: true,
    moreViews: ["opened", "the card"],
  },
  {
    slug: "celebration-box",
    food: BOX_LABEL,
    name: "Celebration Box",
    category: "gift-boxes",
    collections: ["wedding-favours"],
    shortDescription:
      "Chocolates, cashews and fresh flowers, for the bigger days.",
    description: [
      "Sixteen chocolates, roasted cashews and fresh jasmine or roses, picked on the day.",
      "Tell us the occasion and the colours. We make each one to order.",
    ],
    priceInr: 2400,
    contents: [
      "16 handmade chocolates",
      "250 g roasted cashews",
      "Fresh jasmine or roses",
      "A handwritten card",
    ],
    leadTimeDays: 3,
    customisable: true,
    availability: "madeToOrder",
  },
  {
    slug: "rose-and-chocolate-box",
    food: CHOCOLATE_LABEL,
    name: "Rose and Chocolate Box",
    category: "gift-boxes",
    collections: ["thank-you"],
    shortDescription: "A dozen roses and nine chocolates, boxed together.",
    description: [
      "Fresh roses and handmade chocolates in one box.",
      "Back soon. Message us and we will tell you when.",
    ],
    priceInr: 1850,
    contents: ["9 handmade chocolates", "12 fresh roses", "A handwritten card"],
    availability: "soldOut",
  },
  {
    slug: "wedding-favour-pouch",
    food: BOX_LABEL,
    name: "Wedding Favour Pouch",
    category: "wedding-favours",
    collections: ["wedding-favours"],
    shortDescription:
      "Cashews or chocolates for each guest, with your names on the tag.",
    description: [
      "A small pouch for every guest, in your colours, with your names and date on the tag.",
      "Price depends on the filling and the number of guests. Message us and we will send a quote.",
    ],
    priceOnRequest: true,
    contents: [
      "50 g roasted cashews or 3 chocolates",
      "Names and date on the tag",
      "Cotton pouch in your colours",
    ],
    minOrderQty: 25,
    leadTimeDays: 10,
    customisable: true,
    availability: "madeToOrder",
  },
  {
    slug: "wedding-favour-box",
    food: CHOCOLATE_LABEL,
    name: "Wedding Favour Box",
    category: "wedding-favours",
    collections: ["wedding-favours"],
    shortDescription:
      "Four chocolates in a small box, with your names on the lid.",
    description: [
      "Four handmade chocolates in a small box, finished with your names and date.",
      "From 50 boxes. Allow us two weeks.",
    ],
    priceInr: 180,
    contents: ["4 handmade chocolates", "Names and date on the lid"],
    minOrderQty: 50,
    leadTimeDays: 14,
    customisable: true,
    availability: "madeToOrder",
    featured: true,
  },
  {
    slug: "fill-your-own-pouch",
    food: FILL_YOUR_OWN_LABEL,
    name: "Fill-your-own Pouch",
    category: "thank-you-pouches",
    collections: [],
    shortDescription:
      "A cotton pouch, filled with up to three things you choose.",
    description: [
      "Choose up to three fillings and we fill the pouch by hand, tie it with ribbon and add a card.",
      "Choose one twice if it is the favourite. The price is the pouch and what you put in it.",
    ],
    priceInr: 120,
    contents: ["Cotton pouch with ribbon", "A handwritten card"],
    leadTimeDays: 2,
    customisable: true,
    availability: "madeToOrder",
    fillings: ALL_FILLINGS,
    maxFillings: 3,
  },
  {
    slug: "fill-your-own-box",
    food: FILL_YOUR_OWN_LABEL,
    name: "Fill-your-own Box",
    category: "gift-boxes",
    collections: [],
    shortDescription: "A keepsake box with room for six things you choose.",
    description: [
      "A box with six small compartments. You choose what goes in each, and we pack it by hand.",
      "Tied with ribbon, with a card written by hand.",
    ],
    priceInr: 350,
    contents: ["Keepsake box with ribbon", "A handwritten card"],
    leadTimeDays: 2,
    customisable: true,
    availability: "madeToOrder",
    fillings: ALL_FILLINGS,
    maxFillings: 6,
  },
];

const productId = (slug: string) => `seed-product-${slug}`;

// --- Collections -------------------------------------------------------

const collections = [
  {
    slug: "thank-you",
    title: "Thank-you",
    description: "Ways to say thank you, plainly and well.",
  },
  {
    slug: "wedding-favours",
    title: "Wedding Favours",
    description:
      "For the people who came to celebrate with you. Made to order, from 25 pieces.",
  },
];

const collectionId = (slug: string) => `seed-collection-${slug}`;

// --- Build -------------------------------------------------------------

/** Everything the seed creates, in a safe creation order. */
export function seedContent(whatsappNumber: string): {
  assets: SeedAsset[];
  entries: SeedEntry[];
} {
  assets.length = 0;
  const entries: SeedEntry[] = [];
  const add = (
    id: string,
    contentType: string,
    fields: SeedEntry["fields"],
    { backfill, draft }: Pick<SeedEntry, "backfill" | "draft"> = {},
  ) => {
    entries.push({
      id,
      contentType,
      fields,
      ...(backfill && { backfill }),
      ...(draft && { draft }),
    });
    return id;
  };

  const seo = (
    id: string,
    title: string,
    description: string,
    ogImage?: string,
  ) =>
    add(`seed-seo-${id}`, CONTENT_TYPE.seo, {
      title,
      description,
      ogImage: ogImage ? asset(ogImage) : undefined,
      noindex: false,
    });

  for (const c of categories) {
    add(categoryId(c.slug), CONTENT_TYPE.category, {
      name: c.name,
      slug: c.slug,
      parent: c.parent ? ref(categoryId(c.parent)) : undefined,
      description: c.description,
      image: asset(image(`category-${c.slug}`, c.name, PORTRAIT)),
      order: c.order,
    });
  }

  for (const f of fillings) {
    add(fillingId(f.slug), CONTENT_TYPE.filling, {
      name: f.name,
      description: f.description,
      image: asset(image(`filling-${f.slug}`, f.name, SQUARE)),
      priceInr: f.priceInr,
      soldOut: f.soldOut ?? false,
      vegMark: "veg",
      allergens: f.allergens,
    });
  }

  for (const p of products) {
    const variants = (p.variants ?? []).map((v) =>
      add(`seed-variant-${v.id}`, CONTENT_TYPE.productVariant, {
        label: v.label,
        priceInr: v.priceInr,
        sku: v.sku,
      }),
    );
    add(productId(p.slug), CONTENT_TYPE.product, {
      name: p.name,
      slug: p.slug,
      category: ref(categoryId(p.category)),
      collections: p.collections.map((slug) => ref(collectionId(slug))),
      shortDescription: p.shortDescription,
      description: paragraphs(...p.description),
      priceInr: p.priceInr,
      compareAtPriceInr: p.compareAtPriceInr,
      priceOnRequest: p.priceOnRequest ?? false,
      images: [
        asset(image(`product-${p.slug}`, p.name, PORTRAIT)),
        ...(p.moreViews ?? []).map((view, i) =>
          asset(
            image(`product-${p.slug}-${i + 2}`, `${p.name}, ${view}`, PORTRAIT),
          ),
        ),
      ],
      contents: p.contents,
      minOrderQty: p.minOrderQty ?? 1,
      leadTimeDays: p.leadTimeDays,
      customisable: p.customisable ?? false,
      availability: p.availability,
      featured: p.featured ?? false,
      variants: variants.length > 0 ? variants.map(ref) : undefined,
      fillings: p.fillings?.map((slug) => ref(fillingId(slug))),
      maxFillings: p.maxFillings,
      isFood: p.food !== undefined,
      ...(p.food && { ...p.food, vegMark: "veg" }),
      countryOfOrigin: "India",
    });
  }

  for (const c of collections) {
    add(collectionId(c.slug), CONTENT_TYPE.collection, {
      title: c.title,
      slug: c.slug,
      description: c.description,
      heroImage: asset(image(`collection-${c.slug}`, c.title, BANNER)),
      // Collection order is what the site shows; keep it in the order above.
      products: products
        .filter((p) => p.collections.includes(c.slug))
        .map((p) => ref(productId(p.slug))),
      seo: ref(seo(`collection-${c.slug}`, `${c.title} · Ruhi`, c.description)),
    });
  }

  // Sections gained "tone" (and the WhatsApp one "prefillMessage") in
  // migration 0004: backfilled onto sections seeded before it.
  const section = (
    id: string,
    contentType: string,
    fields: SeedEntry["fields"],
  ) =>
    add(id, contentType, fields, {
      backfill:
        contentType === CONTENT_TYPE.sectionWhatsAppCallout
          ? ["tone", "prefillMessage"]
          : ["tone"],
    });

  // Links and pages. Pages link to each other through Link entries.
  const link = (
    id: string,
    label: string,
    target: { internal: string } | { url: string },
  ) =>
    add(`seed-link-${id}`, CONTENT_TYPE.link, {
      label,
      internal: "internal" in target ? ref(target.internal) : undefined,
      url: "url" in target ? target.url : undefined,
    });

  const homeId = "seed-page-home";
  const storyPageId = "seed-page-our-story";
  const contactPageId = "seed-page-contact";

  const whatsAppCallout = section(
    "seed-section-whatsapp",
    CONTENT_TYPE.sectionWhatsAppCallout,
    {
      tone: "maroon",
      heading: "Order on WhatsApp",
      body: "Tell us what you need and when. We will reply, confirm the details and the delivery day.",
      buttonLabel: "Message us on WhatsApp",
      prefillMessage: "Hello Ruhi, I would like to ask about an order.",
    },
  );

  // Tones alternate for a calm rhythm: the hero and the products share
  // one cream opening, then blush, cream, and the maroon close.
  const homeSections = [
    section("seed-section-home-hero", CONTENT_TYPE.sectionHero, {
      tone: "cream",
      eyebrow: "Crafted with Soul",
      heading: "A thank you, made with care",
      body: "A pouch or a box, filled with the things you choose and packed by hand in Kerala.",
      image: asset(image("hero-home", "A thank you, made with care", PORTRAIT)),
      ctas: [
        ref(
          link("home-thank-you", "See the thank-you collection", {
            internal: collectionId("thank-you"),
          }),
        ),
        ref(link("home-our-story", "Our story", { internal: storyPageId })),
      ],
    }),
    section("seed-section-home-featured", CONTENT_TYPE.sectionProductGrid, {
      tone: "cream",
      eyebrow: "Made with care",
      heading: "Ready to send",
      source: "featured",
      limit: 4,
    }),
    section(
      "seed-section-home-collections",
      CONTENT_TYPE.sectionCollectionGrid,
      {
        tone: "blush",
        eyebrow: "Collections",
        heading: "For every kind of thank you",
        collections: collections.map((c) => ref(collectionId(c.slug))),
      },
    ),
    section("seed-section-home-story", CONTENT_TYPE.sectionStory, {
      tone: "cream",
      eyebrow: "Our story",
      heading: "Ruhi means “of the soul”",
      body: [
        "We began with a simple wish: to help people say thank you well.",
        "Every pouch and box is filled with the things you choose, and finished with a card in your words.",
        "It is a small thing. We think small things matter.",
      ].join("\n\n"),
      image: asset(image("story-home", "Ruhi means of the soul", PORTRAIT)),
      imageSide: "right",
    }),
    whatsAppCallout,
  ];

  add(homeId, CONTENT_TYPE.page, {
    title: "Home",
    slug: "home",
    sections: homeSections.map(ref),
    seo: ref(
      seo(
        "home",
        "Ruhi — Crafted with Soul",
        "Thoughtful things, made with care. Filled as you choose and delivered across Kerala.",
      ),
    ),
  });

  add(storyPageId, CONTENT_TYPE.page, {
    title: "Our Story",
    slug: "our-story",
    sections: [
      section("seed-section-story-hero", CONTENT_TYPE.sectionHero, {
        tone: "cream",
        eyebrow: "Our story",
        heading: "Made with care, for you",
        body: "Ruhi is a small studio in Kerala. We make thoughtful things for the moments that matter.",
        image: asset(
          image("hero-our-story", "Made with care, for you", PORTRAIT),
        ),
      }),
      section("seed-section-story-making", CONTENT_TYPE.sectionStory, {
        tone: "blush",
        eyebrow: "How we work",
        heading: "Filled and tied by hand",
        body: [
          "You choose what goes inside, and we pack it by hand in a pouch or a box. Tell us what you have in mind, or ask us for ideas.",
          "When you order, we talk on WhatsApp. We confirm what goes inside, the words on the card and the delivery day.",
        ].join("\n\n"),
        image: asset(
          image("story-making", "Filled and tied by hand", PORTRAIT),
        ),
        imageSide: "left",
      }),
      whatsAppCallout,
    ].map(ref),
    seo: ref(
      seo(
        "our-story",
        "Our Story · Ruhi",
        "Ruhi means “of the soul”. A small Kerala studio making thoughtful things by hand.",
      ),
    ),
  });

  add(contactPageId, CONTENT_TYPE.page, {
    title: "Contact",
    slug: "contact",
    sections: [
      // A draft: until it is published, the page shows only the WhatsApp band.
      add(
        "seed-section-contact-details",
        CONTENT_TYPE.sectionRichText,
        {
          tone: "cream",
          heading: "Contact us",
          body: contactDetailsBody(whatsappNumber),
        },
        { draft: true },
      ),
      section(
        "seed-section-contact-whatsapp",
        CONTENT_TYPE.sectionWhatsAppCallout,
        {
          tone: "maroon",
          heading: "Talk to us",
          body: "WhatsApp is the quickest way to reach us. We deliver across Kerala.",
          buttonLabel: "Message us on WhatsApp",
          prefillMessage: "Hello Ruhi, I would like to ask about an order.",
        },
      ),
    ].map(ref),
    seo: ref(
      seo(
        "contact",
        "Contact · Ruhi",
        "Message Ruhi on WhatsApp. We deliver across Kerala.",
      ),
    ),
  });

  // Policy pages: drafts for the owner to review. Their footer links are
  // published, but the site leaves a link out until its page is published.
  const policyLinks = policySeeds(whatsappNumber).map((policy) => {
    const pageId = `seed-page-${policy.slug}`;
    add(
      pageId,
      CONTENT_TYPE.page,
      {
        title: policy.title,
        slug: policy.slug,
        sections: [
          ref(
            add(
              `seed-section-policy-${policy.slug}`,
              CONTENT_TYPE.sectionRichText,
              { tone: "cream", heading: policy.title, body: policy.body },
              { draft: true },
            ),
          ),
        ],
        seo: ref(
          seo(
            `policy-${policy.slug}`,
            `${policy.title} · Ruhi`,
            policy.description,
          ),
        ),
      },
      { draft: true },
    );
    return link(`footer-${policy.slug}`, policy.title, { internal: pageId });
  });

  // Footer columns. "Help" holds the policy pages (filled in on spaces
  // seeded before they existed, while its links are still empty).
  const linkGroup = (
    id: string,
    title: string,
    links: string[],
    backfill?: string[],
  ) =>
    add(
      `seed-link-group-${id}`,
      CONTENT_TYPE.linkGroup,
      { title, links: links.length > 0 ? links.map(ref) : undefined },
      { backfill },
    );
  const footerLinkGroups = [
    linkGroup(
      "shop",
      "Shop",
      categories
        .filter((c) => c.parent)
        .map((c) =>
          link(`footer-${c.slug}`, c.name, { internal: categoryId(c.slug) }),
        )
        .concat(
          link(ENQUIRY_FOOTER_LINK.id, ENQUIRY_FOOTER_LINK.label, {
            url: ENQUIRY_FOOTER_LINK.url,
          }),
        ),
    ),
    linkGroup("ruhi", "Ruhi", [
      link("footer-our-story", "Our Story", { internal: storyPageId }),
      link("footer-contact", "Contact", { internal: contactPageId }),
    ]),
    linkGroup("help", "Help", policyLinks, ["links"]),
  ];

  add(
    "seed-site-settings",
    CONTENT_TYPE.siteSettings,
    {
      tagline: "Crafted with Soul",
      whatsappNumber,
      deliveryNote:
        "We deliver across Kerala. Order on WhatsApp and we will confirm the day with you.",
      navLinks: [
        link("nav-shop", "Shop", { url: "/shop" }),
        link("nav-collections", "Collections", { url: "/collections" }),
        link(ENQUIRY_NAV_LINK.id, ENQUIRY_NAV_LINK.label, {
          url: ENQUIRY_NAV_LINK.url,
        }),
        link("nav-our-story", "Our Story", { internal: storyPageId }),
        link("nav-contact", "Contact", { internal: contactPageId }),
      ].map(ref),
      defaultSeo: ref(
        seo(
          "default",
          "Ruhi — Crafted with Soul",
          "Thoughtful things, made with care. Filled as you choose and delivered across Kerala.",
          image("share-default", "Ruhi · Crafted with Soul", SHARE),
        ),
      ),
      footerLinkGroups: footerLinkGroups.map(ref),
      // The other business details (address, email, grievance officer,
      // FSSAI number) are facts only the owner can fill in.
      businessName: "Ruhi",
    },
    { backfill: ["footerLinkGroups", "businessName"] },
  );

  return { assets: [...assets], entries };
}
