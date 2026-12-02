import type { IFieldOptions } from "contentful-migration";
import { describe, expect, it } from "vitest";
import {
  EMAIL_PATTERN,
  FSSAI_PATTERN,
  LINK_URL_PATTERN,
  PHONE_PATTERN,
  SLUG_PATTERN,
  WHATSAPP_NUMBER_PATTERN,
} from "../../src/config/patterns.ts";
import { sectionTones } from "../../src/components/ui/section-tones.ts";
import {
  CONTENT_TYPE,
  SECTION_CONTENT_TYPES,
} from "../../src/lib/cms/contentful/content-types.ts";
import {
  DEFAULT_COUNTRY_OF_ORIGIN,
  DEFAULT_SECTION_TONE,
  DEFAULT_WHATSAPP_PREFILL,
  FIELD_SCHEMAS,
} from "../../src/lib/cms/contentful/mappers.ts";
import { contentModel } from "./model-recorder.ts";

const model = contentModel();

const regexesOf = (options: IFieldOptions | undefined) =>
  // Through RegExp so "/" and "\/" compare equal.
  (options?.validations ?? []).flatMap((v) =>
    v.regexp ? [new RegExp(v.regexp.pattern).source] : [],
  );

describe("content model migrations", () => {
  it("create every content type the site reads", () => {
    expect([...model.keys()].sort()).toEqual(
      Object.values(CONTENT_TYPE).sort(),
    );
  });

  it("give every field help text that fits Contentful's 255 characters", () => {
    for (const [typeId, type] of model) {
      for (const fieldId of type.fields.keys()) {
        const help = type.help.get(fieldId);
        expect(help, `${typeId}.${fieldId}`).toBeTruthy();
        expect(help?.length, `${typeId}.${fieldId}`).toBeLessThanOrEqual(255);
      }
    }
  });

  it("define every field the mappers read", () => {
    for (const [typeId, schema] of Object.entries(FIELD_SCHEMAS)) {
      const fields = model.get(typeId)?.fields;
      for (const fieldId of Object.keys(schema.shape)) {
        expect(fields?.has(fieldId), `${typeId}.${fieldId}`).toBe(true);
      }
    }
  });

  it("only name a display field at creation if it is the first field", () => {
    // contentful-migration publishes a type after its first field, so a
    // display field named up front must already exist by then.
    for (const [typeId, type] of model) {
      const [first] = type.fields.keys();
      if (type.displayFieldAtCreate)
        expect(type.displayFieldAtCreate, typeId).toBe(first);
      expect(
        type.fields.has(type.displayField ?? ""),
        `${typeId} display field`,
      ).toBe(true);
    }
  });

  it("set defaults in the en-IN locale only", () => {
    for (const type of model.values()) {
      for (const options of type.fields.values()) {
        if (options.defaultValue)
          expect(Object.keys(options.defaultValue)).toEqual(["en-IN"]);
      }
    }
  });

  it("validate with the same patterns as the app", () => {
    for (const typeId of ["category", "product", "collection", "page"]) {
      expect(regexesOf(model.get(typeId)?.fields.get("slug"))).toEqual([
        SLUG_PATTERN.source,
      ]);
    }
    expect(
      regexesOf(model.get("siteSettings")?.fields.get("whatsappNumber")),
    ).toEqual([WHATSAPP_NUMBER_PATTERN.source]);
    expect(regexesOf(model.get("link")?.fields.get("url"))).toEqual([
      LINK_URL_PATTERN.source,
    ]);
    const settings = model.get("siteSettings")?.fields;
    for (const id of ["contactEmail", "grievanceOfficerEmail"])
      expect(regexesOf(settings?.get(id)), id).toEqual([EMAIL_PATTERN.source]);
    for (const id of ["contactPhone", "grievanceOfficerPhone"])
      expect(regexesOf(settings?.get(id)), id).toEqual([PHONE_PATTERN.source]);
    expect(regexesOf(settings?.get("fssaiNumber"))).toEqual([
      FSSAI_PATTERN.source,
    ]);
  });

  it("let pages hold every section type", () => {
    const sections = model.get("page")?.fields.get("sections");
    expect(sections?.items?.validations?.[0]?.linkContentType).toEqual([
      ...SECTION_CONTENT_TYPES,
    ]);
  });

  it("default the country of origin to the mapper's fallback", () => {
    expect(
      model.get("product")?.fields.get("countryOfOrigin")?.defaultValue,
    ).toEqual({ "en-IN": DEFAULT_COUNTRY_OF_ORIGIN });
  });

  it("give every section type a tone from the four the site styles", () => {
    const sectionType: Record<string, keyof typeof DEFAULT_SECTION_TONE> = {
      sectionHero: "hero",
      sectionProductGrid: "productGrid",
      sectionCollectionGrid: "collectionGrid",
      sectionStory: "story",
      sectionTestimonials: "testimonials",
      sectionWhatsAppCallout: "whatsAppCallout",
      sectionRichText: "richText",
    };
    for (const typeId of SECTION_CONTENT_TYPES) {
      const tone = model.get(typeId)?.fields.get("tone");
      const type = sectionType[typeId];
      if (!type) throw new Error(`${typeId} missing from this test`);
      expect(tone?.validations?.[0]?.in, typeId).toEqual([...sectionTones]);
      // The mapper's fallback (for older entries) matches the model default.
      expect(tone?.defaultValue, typeId).toEqual({
        "en-IN": DEFAULT_SECTION_TONE[type],
      });
    }
  });

  it("default the WhatsApp pre-filled message to the mapper's fallback", () => {
    expect(
      model.get("sectionWhatsAppCallout")?.fields.get("prefillMessage")
        ?.defaultValue,
    ).toEqual({ "en-IN": DEFAULT_WHATSAPP_PREFILL });
  });
});
