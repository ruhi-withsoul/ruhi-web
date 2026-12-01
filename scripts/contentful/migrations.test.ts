import type { IFieldOptions } from "contentful-migration";
import { describe, expect, it } from "vitest";
import {
  LINK_URL_PATTERN,
  SLUG_PATTERN,
  WHATSAPP_NUMBER_PATTERN,
} from "../../src/config/patterns.ts";
import { sectionTones } from "../../src/components/ui/section-tones.ts";
import {
  CONTENT_TYPE,
  SECTION_CONTENT_TYPES,
} from "../../src/lib/cms/contentful/content-types.ts";
import {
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
  });

  it("give every section type a tone from the four the site styles", () => {
    const sectionType: Record<string, keyof typeof DEFAULT_SECTION_TONE> = {
      sectionHero: "hero",
      sectionProductGrid: "productGrid",
      sectionCollectionGrid: "collectionGrid",
      sectionStory: "story",
      sectionTestimonials: "testimonials",
      sectionWhatsAppCallout: "whatsAppCallout",
    };
    for (const typeId of SECTION_CONTENT_TYPES) {
      const tone = model.get(typeId)?.fields.get("tone");
      expect(tone?.validations?.[0]?.in, typeId).toEqual([...sectionTones]);
      // The mapper's fallback (for older entries) matches the model default.
      expect(tone?.defaultValue, typeId).toEqual({
        "en-IN": DEFAULT_SECTION_TONE[sectionType[typeId] ?? "hero"],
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
