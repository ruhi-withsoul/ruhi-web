import type Migration from "contentful-migration";
import {
  addFields,
  imageOnly,
  linkTo,
  maxLength,
  slugValidations,
} from "../model.ts";

/** Section types a page can hold. Spelled out: migrations are history. */
const SECTION_TYPES = [
  "sectionHero",
  "sectionProductGrid",
  "sectionCollectionGrid",
  "sectionStory",
  "sectionTestimonials",
  "sectionWhatsAppCallout",
];

/**
 * Pages, their sections, links, testimonials and the site settings.
 * Applied once by `pnpm cms:migrate`. Never edit after it has run.
 */
export default function pages(migration: Migration) {
  // --- Link --------------------------------------------------------------
  const link = migration.createContentType("link", {
    name: "Link",
    description:
      "A menu item or button. Points to one of our pages, or to a web address.",
    displayField: "label",
  });
  addFields(link, [
    {
      id: "label",
      name: "Label",
      type: "Symbol",
      required: true,
      validations: maxLength(40),
      help: "The words people click, e.g. “Our Story”. Keep it short.",
    },
    {
      id: "internal",
      name: "Link to a page",
      type: "Link",
      linkType: "Entry",
      validations: linkTo("page", "category", "collection"),
      help: "Pick a page, category or collection. Use this OR a web address below, not both.",
    },
    {
      id: "url",
      name: "Web address",
      type: "Symbol",
      validations: [
        {
          regexp: {
            pattern: "^(?:https?://\\S+|mailto:\\S+|tel:\\+?[\\d\\s-]+|/\\S*)$",
          },
          message:
            "Start with https://, mailto:, tel: or / (for a page on this site, e.g. /shop)",
        },
      ],
      help: "Only if “Link to a page” is empty. A full address (https://…) or a site path like /shop.",
    },
  ]);

  // --- Testimonial -------------------------------------------------------
  const testimonial = migration.createContentType("testimonial", {
    name: "Testimonial",
    description:
      "Kind words from a real customer, shared with their permission.",
  });
  addFields(testimonial, [
    {
      id: "quote",
      name: "Quote",
      type: "Text",
      required: true,
      validations: maxLength(400),
      help: "Their words, as they said them. A sentence or two is plenty.",
    },
    {
      id: "name",
      name: "Name",
      type: "Symbol",
      required: true,
      help: "How they are happy to be named, e.g. “Anjali” or “Anjali R.”.",
    },
    {
      id: "place",
      name: "Place",
      type: "Symbol",
      help: "Optional. Their town, e.g. “Thrissur”.",
    },
  ]);
  // Set after the fields exist: the type is first published after its first field.
  testimonial.displayField("name");

  // --- Sections ----------------------------------------------------------
  const eyebrow = {
    id: "eyebrow",
    name: "Small heading",
    type: "Symbol" as const,
    validations: maxLength(40),
    help: "Optional. A few words shown small and in capitals above the heading.",
  };
  const heading = (help: string) => ({
    id: "heading",
    name: "Heading",
    type: "Symbol" as const,
    required: true,
    validations: maxLength(90),
    help,
  });

  const hero = migration.createContentType("sectionHero", {
    name: "Section · Hero",
    description:
      "The large opening band of a page: a heading, a line or two, an image and buttons.",
  });
  addFields(hero, [
    eyebrow,
    heading(
      "The main line of the page. Short and warm, e.g. “A thank you, made with care”.",
    ),
    {
      id: "body",
      name: "Text",
      type: "Text",
      validations: maxLength(240),
      help: "Optional. One or two short sentences under the heading.",
    },
    {
      id: "image",
      name: "Image",
      type: "Link",
      linkType: "Asset",
      validations: imageOnly,
      help: "The large photo. Landscape, at least 1600 px wide. The first thing visitors see.",
    },
    {
      id: "ctas",
      name: "Buttons",
      type: "Array",
      items: { type: "Link", linkType: "Entry", validations: linkTo("link") },
      validations: [{ size: { max: 2 }, message: "Up to two buttons." }],
      help: "Up to two. The first is the main button.",
    },
  ]);
  // Set after the fields exist: the type is first published after its first field.
  hero.displayField("heading");

  const productGrid = migration.createContentType("sectionProductGrid", {
    name: "Section · Product grid",
    description: "A row of product cards, chosen automatically.",
  });
  addFields(productGrid, [
    eyebrow,
    heading("Above the products, e.g. “Ready to send”."),
    {
      id: "source",
      name: "Show",
      type: "Symbol",
      required: true,
      defaultValue: { "en-IN": "featured" },
      validations: [{ in: ["featured", "category", "collection"] }],
      widget: "radio",
      help: "featured: products marked Featured. category or collection: the products in the one you pick below.",
    },
    {
      id: "sourceRef",
      name: "Which category or collection",
      type: "Link",
      linkType: "Entry",
      validations: linkTo("category", "collection"),
      help: "Needed when “Show” is category or collection. Leave empty for featured.",
    },
    {
      id: "limit",
      name: "How many",
      type: "Integer",
      defaultValue: { "en-IN": 8 },
      validations: [
        { range: { min: 1, max: 24 }, message: "Between 1 and 24." },
      ],
      help: "The most products to show. 4 or 8 sit neatly in rows.",
    },
  ]);
  // Set after the fields exist: the type is first published after its first field.
  productGrid.displayField("heading");

  const collectionGrid = migration.createContentType("sectionCollectionGrid", {
    name: "Section · Collection grid",
    description: "Cards linking to collections.",
  });
  addFields(collectionGrid, [
    eyebrow,
    heading("Above the cards, e.g. “Collections”."),
    {
      id: "collections",
      name: "Collections",
      type: "Array",
      required: true,
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo("collection"),
      },
      validations: [{ size: { min: 1 } }],
      help: "The collections to show, in order.",
    },
  ]);
  // Set after the fields exist: the type is first published after its first field.
  collectionGrid.displayField("heading");

  const story = migration.createContentType("sectionStory", {
    name: "Section · Story",
    description:
      "A picture beside a few paragraphs. For who we are and how we work.",
  });
  addFields(story, [
    eyebrow,
    heading("e.g. “Ruhi means ‘of the soul’”."),
    {
      id: "body",
      name: "Text",
      type: "Text",
      required: true,
      help: "Short paragraphs. Leave a blank line between paragraphs.",
    },
    {
      id: "image",
      name: "Image",
      type: "Link",
      linkType: "Asset",
      validations: imageOnly,
      help: "Optional. Portrait 4:5 works best; it sits in an arch frame.",
    },
    {
      id: "imageSide",
      name: "Image side",
      type: "Symbol",
      defaultValue: { "en-IN": "left" },
      validations: [{ in: ["left", "right"] }],
      widget: "radio",
      help: "Which side the picture sits on, on larger screens. On phones it sits above the text.",
    },
  ]);
  // Set after the fields exist: the type is first published after its first field.
  story.displayField("heading");

  const testimonials = migration.createContentType("sectionTestimonials", {
    name: "Section · Testimonials",
    description: "Kind words from customers.",
    displayField: "heading",
  });
  addFields(testimonials, [
    heading("e.g. “Kind words”."),
    {
      id: "testimonials",
      name: "Testimonials",
      type: "Array",
      required: true,
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo("testimonial"),
      },
      validations: [{ size: { min: 1 } }],
      help: "The quotes to show, in order. Three is a good number.",
    },
  ]);

  const whatsApp = migration.createContentType("sectionWhatsAppCallout", {
    name: "Section · WhatsApp",
    description:
      "An invitation to message us on WhatsApp. The number comes from Site settings.",
    displayField: "heading",
  });
  addFields(whatsApp, [
    heading("e.g. “Order on WhatsApp”."),
    {
      id: "body",
      name: "Text",
      type: "Text",
      validations: maxLength(240),
      help: "Optional. A sentence on what happens next, e.g. that we reply and confirm the day.",
    },
    {
      id: "buttonLabel",
      name: "Button label",
      type: "Symbol",
      required: true,
      validations: maxLength(40),
      help: "e.g. “Message us on WhatsApp”.",
    },
  ]);

  // --- Page --------------------------------------------------------------
  const page = migration.createContentType("page", {
    name: "Page",
    description: "A page built from sections, like Home or Our Story.",
    displayField: "title",
  });
  addFields(page, [
    {
      id: "title",
      name: "Title",
      type: "Symbol",
      required: true,
      help: "The page's name, e.g. “Our Story”. Used in the browser tab if SEO is empty.",
    },
    {
      id: "slug",
      name: "Web address",
      type: "Symbol",
      required: true,
      validations: slugValidations,
      widget: "slugEditor",
      settings: { trackingFieldId: "title" },
      help: "The page's address, e.g. our-story. The home page must be exactly: home",
    },
    {
      id: "sections",
      name: "Sections",
      type: "Array",
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo(...SECTION_TYPES),
      },
      help: "The bands of the page, top to bottom. Drag to reorder. One motif per section is plenty.",
    },
    {
      id: "seo",
      name: "SEO",
      type: "Link",
      linkType: "Entry",
      validations: linkTo("seo"),
      help: "Optional. How this page appears in Google and link previews. Empty uses the site default.",
    },
  ]);

  // --- Site settings (one entry only) -----------------------------------
  const settings = migration.createContentType("siteSettings", {
    name: "Site settings",
    description:
      "Details used across the whole site. Keep exactly one of these.",
    displayField: "tagline",
  });
  addFields(settings, [
    {
      id: "tagline",
      name: "Tagline",
      type: "Symbol",
      required: true,
      help: "Our line under the name: “Crafted with Soul”.",
    },
    {
      id: "whatsappNumber",
      name: "WhatsApp number",
      type: "Symbol",
      required: true,
      validations: [
        {
          regexp: { pattern: "^[1-9]\\d{9,14}$" },
          message:
            "Digits only, starting with the country code, no + or spaces, e.g. 919812345678",
        },
      ],
      help: "Where orders arrive. Digits only, country code first, no + or spaces, e.g. 919812345678.",
    },
    {
      id: "deliveryNote",
      name: "Delivery note",
      type: "Symbol",
      required: true,
      validations: maxLength(160),
      help: "Where and how we deliver, in one sentence, e.g. “We deliver across Kochi and Thrissur.”",
    },
    {
      id: "announcement",
      name: "Announcement",
      type: "Symbol",
      validations: maxLength(100),
      help: "Optional. A short note in a thin band at the top of every page. Leave empty to hide it.",
    },
    {
      id: "instagramUrl",
      name: "Instagram",
      type: "Symbol",
      validations: [
        {
          regexp: {
            pattern: "^https://(www\\.)?instagram\\.com/[A-Za-z0-9._]+/?$",
          },
          message: "The full address, e.g. https://instagram.com/yourname",
        },
      ],
      help: "Optional. Our Instagram profile, e.g. https://instagram.com/yourname",
    },
    {
      id: "navLinks",
      name: "Menu",
      type: "Array",
      items: { type: "Link", linkType: "Entry", validations: linkTo("link") },
      validations: [
        { size: { max: 6 }, message: "Six at most, so the menu stays calm." },
      ],
      help: "The main menu, in order. Shop, Collections, Our Story, Contact. Avoid “gift shop”: Ruhi will grow beyond gifts.",
    },
    {
      id: "defaultSeo",
      name: "Default SEO",
      type: "Link",
      linkType: "Entry",
      required: true,
      validations: linkTo("seo"),
      help: "Used for any page without its own SEO.",
    },
  ]);
}
