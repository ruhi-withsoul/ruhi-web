import type Migration from "contentful-migration";
import { addFields, maxLength } from "../model.ts";

/** Section types a page can hold, now with rich text. Spelled out: migrations are history. */
const SECTION_TYPES = [
  "sectionHero",
  "sectionProductGrid",
  "sectionCollectionGrid",
  "sectionStory",
  "sectionTestimonials",
  "sectionWhatsAppCallout",
  "sectionRichText",
];

// Patterns spelled out too (the app's copies live in src/config/patterns.ts;
// a test checks they agree).
const EMAIL = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";
const PHONE = "^\\+?\\d[\\d\\s-]{6,18}\\d$";
const FSSAI = "^\\d{14}$";

const email = [
  { regexp: { pattern: EMAIL }, message: "An email address, e.g. hello@…" },
];
const phone = [
  {
    regexp: { pattern: PHONE },
    message: "Digits, with spaces or hyphens if you like, e.g. +91 98123 45678",
  },
];

/**
 * Launch details: who we are and how to reach us (site settings), food
 * labelling (product), and a rich text section for policy pages.
 * Applied once by `pnpm cms:migrate`. Never edit after it has run.
 */
export default function launchReadiness(migration: Migration) {
  // --- Site settings: business and grievance officer -----------------------
  // Optional in the model, so the existing settings entry stays publishable;
  // the footer shows each line only once it is filled in.
  addFields(migration.editContentType("siteSettings"), [
    {
      id: "businessName",
      name: "Business name",
      type: "Symbol",
      validations: maxLength(100),
      help: "The name the business is registered under, shown in the footer, e.g. Ruhi or the proprietor's trading name.",
    },
    {
      id: "businessAddress",
      name: "Business address",
      type: "Text",
      validations: maxLength(300),
      help: "Where the business is registered. One line per line of the address. Shown in the footer.",
    },
    {
      id: "contactEmail",
      name: "Contact email",
      type: "Symbol",
      validations: email,
      help: "The email customers can write to. Shown on the Contact page and in the policies.",
    },
    {
      id: "contactPhone",
      name: "Contact phone",
      type: "Symbol",
      validations: phone,
      help: "A phone number customers can call, with country code, e.g. +91 98123 45678.",
    },
    {
      id: "grievanceOfficerName",
      name: "Grievance officer · name",
      type: "Symbol",
      validations: maxLength(80),
      help: "The person who handles complaints (Indian e-commerce rules ask us to name them). The footer line shows once name, role and email are filled in.",
    },
    {
      id: "grievanceOfficerDesignation",
      name: "Grievance officer · role",
      type: "Symbol",
      validations: maxLength(80),
      help: "Their role, e.g. Founder or Proprietor.",
    },
    {
      id: "grievanceOfficerEmail",
      name: "Grievance officer · email",
      type: "Symbol",
      validations: email,
      help: "Where complaints go. Shown in the footer.",
    },
    {
      id: "grievanceOfficerPhone",
      name: "Grievance officer · phone",
      type: "Symbol",
      validations: phone,
      help: "Optional. A number for complaints, with country code.",
    },
    {
      id: "fssaiNumber",
      name: "FSSAI number",
      type: "Symbol",
      validations: [
        { regexp: { pattern: FSSAI }, message: "Exactly 14 digits" },
      ],
      help: "The 14-digit FSSAI licence or registration number. Shown in the footer and with food details. Leave empty until you have it.",
    },
  ]);

  // --- Product: food labelling ---------------------------------------------
  addFields(migration.editContentType("product"), [
    {
      id: "isFood",
      name: "Contains food",
      type: "Boolean",
      defaultValue: { "en-IN": false },
      settings: { trueLabel: "Yes", falseLabel: "No" },
      help: "Yes for anything with chocolates, cashews or other food. Shows the Food details on the product page.",
    },
    {
      id: "ingredients",
      name: "Ingredients",
      type: "Text",
      validations: maxLength(1000),
      help: "Only when it contains food. In order, largest first, as on the label, e.g. Cashews (98%), salt, sunflower oil.",
    },
    {
      id: "allergens",
      name: "Allergens",
      type: "Symbol",
      validations: maxLength(200),
      help: "Only when it contains food. What someone with an allergy must know, e.g. Contains cashew (tree nut) and milk.",
    },
    {
      id: "vegMark",
      name: "Veg or non-veg",
      type: "Symbol",
      defaultValue: { "en-IN": "veg" },
      validations: [{ in: ["veg", "nonVeg", "none"] }],
      widget: "radio",
      help: "veg: the green dot. nonVeg: the brown triangle (contains egg, meat or fish). none: not food, no mark.",
    },
    {
      id: "bestBefore",
      name: "Best before",
      type: "Symbol",
      validations: maxLength(60),
      help: "Only when it contains food. Short, e.g. Best within 30 days.",
    },
    {
      id: "countryOfOrigin",
      name: "Country of origin",
      type: "Symbol",
      defaultValue: { "en-IN": "India" },
      validations: maxLength(60),
      help: "Where it is made. Shown on every product. Empty means India.",
    },
  ]);

  // --- Rich text section, for policy pages ---------------------------------
  const richText = migration.createContentType("sectionRichText", {
    name: "Section · Text",
    description:
      "A heading and formatted text. For policy pages like Shipping and Returns, and the Contact page.",
    displayField: "heading",
  });
  addFields(richText, [
    {
      id: "heading",
      name: "Heading",
      type: "Symbol",
      required: true,
      validations: maxLength(80),
      help: "The section's title. On a page that starts with this section, it is the page's main heading, e.g. Shipping and delivery.",
    },
    {
      id: "body",
      name: "Text",
      type: "RichText",
      required: true,
      validations: [
        {
          enabledNodeTypes: [
            "heading-2",
            "heading-3",
            "unordered-list",
            "ordered-list",
            "hyperlink",
          ],
          message: "Paragraphs, headings, lists and links only.",
        },
        { enabledMarks: ["bold", "italic"], message: "Bold and italic only." },
      ],
      help: "Short paragraphs. Use Heading 2 for each part (e.g. Where we deliver) and lists for steps.",
    },
    {
      id: "tone",
      name: "Colour",
      type: "Symbol",
      defaultValue: { "en-IN": "cream" },
      validations: [{ in: ["cream", "blush", "maroon", "plum"] }],
      widget: "radio",
      help: "The band's background. Cream suits long text best.",
    },
  ]);

  migration
    .editContentType("page")
    .editField("sections")
    .items({
      type: "Link",
      linkType: "Entry",
      validations: [{ linkContentType: SECTION_TYPES }],
    });
}
