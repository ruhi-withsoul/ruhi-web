import type Migration from "contentful-migration";
import { addFields, imageOnly, linkTo, maxLength, rupees } from "../model.ts";

/**
 * Fill your own: a pouch or box (a Product) lists the fillings a customer
 * may choose and how many fit. Each filling has its own price, added to the
 * product's. Applied once by `pnpm cms:migrate`. Never edit after it has run.
 */
export default function fillings(migration: Migration) {
  // --- Filling -------------------------------------------------------------
  const filling = migration.createContentType("filling", {
    name: "Filling",
    description:
      "Something a customer can put in a fill-your-own pouch or box, e.g. roasted cashews. Offered on each product under Fillings.",
    displayField: "name",
  });
  addFields(filling, [
    {
      id: "name",
      name: "Name",
      type: "Symbol",
      required: true,
      validations: maxLength(60),
      help: "Short and plain, e.g. Roasted cashews. Shown in the picker, the bag and the order.",
    },
    {
      id: "description",
      name: "Amount or detail",
      type: "Symbol",
      validations: maxLength(100),
      help: "Optional. How much one counts as, or a word about it, e.g. 50 g, lightly salted.",
    },
    {
      id: "image",
      name: "Image",
      type: "Link",
      linkType: "Asset",
      validations: imageOnly,
      help: "Optional. A small square photo for the picker. Describe it in the image's Description.",
    },
    {
      id: "priceInr",
      name: "Price (₹)",
      type: "Integer",
      required: true,
      validations: rupees,
      help: "Whole rupees for one of this filling, added to the pouch or box price, e.g. 90. Use 0 if it costs nothing extra.",
    },
    {
      id: "soldOut",
      name: "Sold out",
      type: "Boolean",
      defaultValue: { "en-IN": false },
      settings: { trueLabel: "Yes", falseLabel: "No" },
      help: "Turn on when we are out of it. It stays in the picker, greyed out, and can't be chosen.",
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
      id: "allergens",
      name: "Allergens",
      type: "Symbol",
      validations: maxLength(200),
      help: "Only for food. What someone with an allergy must know, e.g. Contains cashew (a tree nut).",
    },
  ]);

  // --- Product: which fillings, and how many -------------------------------
  addFields(migration.editContentType("product"), [
    {
      id: "fillings",
      name: "Fillings",
      type: "Array",
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo("filling"),
      },
      validations: [
        { size: { max: 40 }, message: "Up to 40 fillings per product." },
      ],
      help: "Only for fill-your-own pouches and boxes. The fillings customers choose from, in the order they should see them. Set Most fillings too.",
    },
    {
      id: "maxFillings",
      name: "Most fillings",
      type: "Integer",
      validations: [{ range: { min: 1, max: 30 }, message: "From 1 to 30." }],
      help: "With Fillings: how many fit in one, e.g. 4. Customers choose at least 1 and up to this many; a filling chosen twice counts twice.",
    },
  ]);
}
