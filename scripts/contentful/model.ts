import type {
  ContentType,
  IFieldOptions,
  IValidation,
} from "contentful-migration";

/**
 * Helpers for content-model migrations: one call defines a field and its
 * help text together, so no field ships without guidance for editors.
 */

/** Contentful's built-in editor widgets we use (the package doesn't export its union). */
type Widget =
  | "singleLine"
  | "multipleLine"
  | "slugEditor"
  | "numberEditor"
  | "boolean"
  | "radio"
  | "dropdown"
  | "richTextEditor"
  | "listInput"
  | "entryLinkEditor"
  | "entryLinksEditor"
  | "assetLinkEditor"
  | "assetLinksEditor"
  | "assetGalleryEditor";

export type FieldSpec = Omit<IFieldOptions, "name"> & {
  id: string;
  name: string;
  /** Shown under the field in Contentful. Plain words, brand voice, ≤ 255 chars. */
  help: string;
  widget?: Widget;
  /** Extra widget settings, e.g. trueLabel for booleans. */
  settings?: Record<string, string | number | boolean>;
};

function defaultWidget(field: FieldSpec): Widget {
  switch (field.type) {
    case "Symbol":
      return "singleLine";
    case "Text":
      return "multipleLine";
    case "Integer":
    case "Number":
      return "numberEditor";
    case "Boolean":
      return "boolean";
    case "RichText":
      return "richTextEditor";
    case "Link":
      return field.linkType === "Asset" ? "assetLinkEditor" : "entryLinkEditor";
    case "Array":
      if (field.items?.type === "Symbol") return "listInput";
      return field.items?.linkType === "Asset"
        ? "assetLinksEditor"
        : "entryLinksEditor";
    default:
      return "singleLine";
  }
}

/** Create fields on a content type, each with its editor widget and help text. */
export function addFields(contentType: ContentType, fields: FieldSpec[]): void {
  for (const { id, help, widget, settings, ...options } of fields) {
    contentType.createField(id, options);
    contentType.changeFieldControl(
      id,
      "builtin",
      widget ?? defaultWidget({ id, help, ...options }),
      {
        helpText: help,
        ...settings,
      },
    );
  }
}

// Shared validations. Migrations are history: if these ever change, write a
// new migration rather than editing old ones.

export const slugValidations: IValidation[] = [
  { unique: true },
  {
    regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
    message: "Lowercase words joined by hyphens, like thank-you-pouches",
  },
];

export const imageOnly: IValidation[] = [{ linkMimetypeGroup: ["image"] }];

export const rupees: IValidation[] = [
  {
    range: { min: 0, max: 1000000 },
    message: "Whole rupees, no symbol or commas",
  },
];

export const linkTo = (...contentTypes: string[]): IValidation[] => [
  { linkContentType: contentTypes },
];

export const maxLength = (max: number): IValidation[] => [
  { size: { max }, message: `Keep it under ${max} characters` },
];
