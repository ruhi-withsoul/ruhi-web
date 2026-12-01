import type Migration from "contentful-migration";
import {
  addFields,
  imageOnly,
  linkTo,
  maxLength,
  rupees,
  slugValidations,
} from "../model.ts";

/**
 * The catalogue: SEO, categories, products and their options, collections.
 * Applied once by `pnpm cms:migrate`. Never edit after it has run; add a
 * new numbered migration instead.
 */
export default function catalogue(migration: Migration) {
  // --- SEO ---------------------------------------------------------------
  const seo = migration.createContentType("seo", {
    name: "SEO",
    description:
      "How a page appears in Google and when shared on WhatsApp or Instagram.",
    displayField: "title",
  });
  addFields(seo, [
    {
      id: "title",
      name: "Title",
      type: "Symbol",
      required: true,
      validations: maxLength(70),
      help: "The title in search results and link previews. About 50–60 characters, e.g. “Thank-you Pouches · Ruhi”.",
    },
    {
      id: "description",
      name: "Description",
      type: "Text",
      validations: maxLength(160),
      help: "One or two short sentences that say what is on the page. Shown under the title in Google.",
    },
    {
      id: "ogImage",
      name: "Share image",
      type: "Link",
      linkType: "Asset",
      validations: imageOnly,
      help: "The picture shown when the link is shared. Best at 1200 × 630.",
    },
    {
      id: "noindex",
      name: "Hide from search engines",
      type: "Boolean",
      defaultValue: { "en-IN": false },
      help: "Turn on only for pages that should not appear in Google, like a private order page.",
    },
  ]);

  // --- Category ----------------------------------------------------------
  const category = migration.createContentType("category", {
    name: "Category",
    description:
      "A shelf in the shop, like Gift Boxes. Categories can sit inside other categories.",
    displayField: "name",
  });
  addFields(category, [
    {
      id: "name",
      name: "Name",
      type: "Symbol",
      required: true,
      help: "As shoppers see it, e.g. “Thank-you Pouches”.",
    },
    {
      id: "slug",
      name: "Web address",
      type: "Symbol",
      required: true,
      validations: slugValidations,
      widget: "slugEditor",
      settings: { trackingFieldId: "name" },
      help: "The last part of the page address, e.g. thank-you-pouches. Filled in from the name. Changing it later breaks old links.",
    },
    {
      id: "parent",
      name: "Inside category",
      type: "Link",
      linkType: "Entry",
      validations: linkTo("category"),
      help: "Leave empty for a top-level category. Pick one to place this inside it, e.g. Gift Boxes inside Gifting.",
    },
    {
      id: "description",
      name: "Description",
      type: "Text",
      help: "A sentence or two shown at the top of the category page.",
    },
    {
      id: "image",
      name: "Image",
      type: "Link",
      linkType: "Asset",
      validations: imageOnly,
      help: "Shown on category cards. A clear product photo works best.",
    },
    {
      id: "order",
      name: "Order",
      type: "Integer",
      defaultValue: { "en-IN": 0 },
      help: "Lower numbers come first among categories at the same level.",
    },
  ]);

  // --- Product option (variant) -----------------------------------------
  const variant = migration.createContentType("productVariant", {
    name: "Product option",
    description: "A choice within a product, like a size or a box of 6 or 12.",
    displayField: "label",
  });
  addFields(variant, [
    {
      id: "label",
      name: "Label",
      type: "Symbol",
      required: true,
      help: "What the shopper picks, e.g. “200 g” or “Box of 12”.",
    },
    {
      id: "priceInr",
      name: "Price (₹)",
      type: "Integer",
      validations: rupees,
      help: "Only if this option costs something different. Whole rupees, no symbol, e.g. 650.",
    },
    {
      id: "sku",
      name: "Stock code",
      type: "Symbol",
      validations: [{ unique: true }],
      help: "Optional. Your own code for this option, if you keep one.",
    },
  ]);

  // --- Product -----------------------------------------------------------
  const product = migration.createContentType("product", {
    name: "Product",
    description:
      "Something we sell: a pouch, a box, a favour, and later clothing and jewellery.",
    displayField: "name",
  });
  addFields(product, [
    {
      id: "name",
      name: "Name",
      type: "Symbol",
      required: true,
      help: "Name the thing plainly, e.g. “Cashew Thank-you Pouch”.",
    },
    {
      id: "slug",
      name: "Web address",
      type: "Symbol",
      required: true,
      validations: slugValidations,
      widget: "slugEditor",
      settings: { trackingFieldId: "name" },
      help: "The last part of the product's address. Filled in from the name. Changing it later breaks old links.",
    },
    {
      id: "category",
      name: "Category",
      type: "Link",
      linkType: "Entry",
      required: true,
      validations: linkTo("category"),
      help: "The shelf it sits on. Pick the most specific one, e.g. Thank-you Pouches rather than Gifting.",
    },
    {
      id: "collections",
      name: "Collections",
      type: "Array",
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo("collection"),
      },
      help: "Optional. Collections this appears in. The order on a collection page is set on the collection itself.",
    },
    {
      id: "shortDescription",
      name: "Short description",
      type: "Symbol",
      validations: maxLength(160),
      help: "One warm sentence for product cards, e.g. “Roasted Kerala cashews in a hand-tied pouch.”",
    },
    {
      id: "description",
      name: "Description",
      type: "RichText",
      validations: [
        {
          enabledNodeTypes: [
            "heading-3",
            "heading-4",
            "unordered-list",
            "ordered-list",
            "hyperlink",
          ],
          message: "Paragraphs, small headings, lists and links only.",
        },
        { enabledMarks: ["bold", "italic"], message: "Bold and italic only." },
      ],
      help: "The full story on the product page. Short paragraphs. What it is, how it is made, how to store it.",
    },
    {
      id: "priceInr",
      name: "Price (₹)",
      type: "Integer",
      validations: rupees,
      help: "Whole rupees, no symbol or commas, e.g. 1250. Needed unless “Price on request” is on.",
    },
    {
      id: "compareAtPriceInr",
      name: "Was price (₹)",
      type: "Integer",
      validations: rupees,
      help: "Optional. The earlier, higher price, shown crossed out. Hidden if not higher than the price.",
    },
    {
      id: "priceOnRequest",
      name: "Price on request",
      type: "Boolean",
      defaultValue: { "en-IN": false },
      help: "Turn on when the price depends on the order, e.g. wedding favours. Shoppers ask on WhatsApp instead.",
    },
    {
      id: "images",
      name: "Images",
      type: "Array",
      required: true,
      items: { type: "Link", linkType: "Asset", validations: imageOnly },
      validations: [{ size: { min: 1 }, message: "Add at least one image." }],
      widget: "assetGalleryEditor",
      help: "At least one. The first is the main photo. Portrait 4:5 works best. Describe each image in its Description for screen readers.",
    },
    {
      id: "contents",
      name: "What's inside",
      type: "Array",
      items: { type: "Symbol" },
      help: "One item per line, e.g. “100 g roasted cashews”, “A handwritten card”.",
    },
    {
      id: "minOrderQty",
      name: "Minimum order",
      type: "Integer",
      defaultValue: { "en-IN": 1 },
      validations: [{ range: { min: 1 }, message: "At least 1." }],
      help: "The fewest a shopper can order. 1 for most things; e.g. 25 for wedding favours.",
    },
    {
      id: "leadTimeDays",
      name: "Days to prepare",
      type: "Integer",
      validations: [{ range: { min: 0, max: 120 } }],
      help: "Optional. How many days we need before it is ready to deliver.",
    },
    {
      id: "customisable",
      name: "Can be personalised",
      type: "Boolean",
      defaultValue: { "en-IN": false },
      help: "Turn on if names, dates or a message can be added.",
    },
    {
      id: "availability",
      name: "Availability",
      type: "Symbol",
      required: true,
      defaultValue: { "en-IN": "inStock" },
      validations: [{ in: ["inStock", "madeToOrder", "soldOut"] }],
      widget: "radio",
      help: "inStock: ready to send. madeToOrder: we make it after the order. soldOut: shown, but can't be ordered.",
    },
    {
      id: "featured",
      name: "Featured",
      type: "Boolean",
      defaultValue: { "en-IN": false },
      help: "Turn on to show it in “featured” product grids, like the one on the home page.",
    },
    {
      id: "variants",
      name: "Options",
      type: "Array",
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo("productVariant"),
      },
      help: "Optional. Choices like sizes or box counts, in the order shoppers should see them.",
    },
    {
      id: "seo",
      name: "SEO",
      type: "Link",
      linkType: "Entry",
      validations: linkTo("seo"),
      help: "Optional. How this product appears in Google and link previews. Leave empty to use the name and short description.",
    },
  ]);

  // --- Collection --------------------------------------------------------
  const collection = migration.createContentType("collection", {
    name: "Collection",
    description:
      "A hand-picked set of products for a moment, like Thank-you or Wedding Favours.",
    displayField: "title",
  });
  addFields(collection, [
    {
      id: "title",
      name: "Title",
      type: "Symbol",
      required: true,
      help: "As shoppers see it, e.g. “Wedding Favours”.",
    },
    {
      id: "slug",
      name: "Web address",
      type: "Symbol",
      required: true,
      validations: slugValidations,
      widget: "slugEditor",
      settings: { trackingFieldId: "title" },
      help: "The last part of the collection's address. Filled in from the title. Changing it later breaks old links.",
    },
    {
      id: "description",
      name: "Description",
      type: "Text",
      help: "A sentence or two about who or what this collection is for.",
    },
    {
      id: "heroImage",
      name: "Main image",
      type: "Link",
      linkType: "Asset",
      validations: imageOnly,
      help: "Shown at the top of the collection and on its card. Landscape works best.",
    },
    {
      id: "products",
      name: "Products",
      type: "Array",
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo("product"),
      },
      help: "The products in this collection. Drag to set the order they appear in.",
    },
    {
      id: "seo",
      name: "SEO",
      type: "Link",
      linkType: "Entry",
      validations: linkTo("seo"),
      help: "Optional. How this collection appears in Google and link previews.",
    },
  ]);
}
