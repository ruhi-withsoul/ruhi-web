import { seedContent, type FieldValue } from "./content.ts";

/**
 * The seed content shaped like Content Delivery API entries and assets:
 * flat (unlocalised) fields, links as Link objects, placeholder image URLs.
 * Used by seed.test.ts and by the app's fixture CMS (CMS_SOURCE=fixtures)
 * for CI and end-to-end tests, so both read exactly what `cms:seed` writes.
 */

export type CdaEntry = {
  sys: {
    id: string;
    type: "Entry";
    contentType: { sys: { id: string } };
  };
  fields: Record<string, unknown>;
};

export type CdaAsset = {
  sys: { id: string; type: "Asset" };
  fields: Record<string, unknown>;
};

function toLink(value: FieldValue): unknown {
  if (Array.isArray(value)) return value.map(toLink);
  if (typeof value === "object" && "ref" in value) {
    return { sys: { type: "Link", linkType: "Entry", id: value.ref } };
  }
  if (typeof value === "object" && "asset" in value) {
    return { sys: { type: "Link", linkType: "Asset", id: value.asset } };
  }
  return value;
}

export function seedAsCda(whatsappNumber: string): {
  entries: CdaEntry[];
  assets: CdaAsset[];
} {
  const { entries, assets } = seedContent(whatsappNumber);
  return {
    entries: entries.map((e) => ({
      sys: {
        id: e.id,
        type: "Entry",
        contentType: { sys: { id: e.contentType } },
      },
      fields: Object.fromEntries(
        Object.entries(e.fields).flatMap(([k, v]) =>
          v === undefined ? [] : [[k, toLink(v)]],
        ),
      ),
    })),
    assets: assets.map((a) => ({
      sys: { id: a.id, type: "Asset" },
      fields: {
        title: a.title,
        description: a.description,
        file: {
          url: `//images.ctfassets.net/seed/${a.id}/placeholder/${a.id}.png`,
          contentType: "image/png",
          details: { image: { width: a.width, height: a.height } },
        },
      },
    })),
  };
}
