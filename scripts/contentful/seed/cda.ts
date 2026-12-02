import { seedContent, type FieldValue } from "./content.ts";

/**
 * Site path of the placeholder images in fixture mode. `pnpm fixtures:images`
 * writes them to public/ (gitignored), so they exist only where generated.
 */
export const FIXTURE_IMAGE_DIR = "/fixture-images";
export const fixtureImagePath = (assetId: string) =>
  `${FIXTURE_IMAGE_DIR}/${assetId}.png`;

/**
 * The seed content shaped like Content Delivery API entries and assets:
 * flat (unlocalised) fields, links as Link objects, local image paths.
 * Used by seed.test.ts and by the app's fixture CMS (CMS_SOURCE=fixtures)
 * for CI and end-to-end tests, so both read exactly what `cms:seed` writes.
 * Drafts are included, as in a preview, so tests cover the policy pages
 * before the owner has published them.
 */

export type CdaEntry = {
  sys: {
    id: string;
    type: "Entry";
    contentType: { sys: { id: string } };
    createdAt: string;
    updatedAt: string;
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

/**
 * Fixed timestamps, one day apart in seed order, so "newest" sorting and
 * sitemap dates are the same on every run.
 */
const SEED_EPOCH = Date.UTC(2026, 0, 1);
const DAY_MS = 86_400_000;
const seedTimestamp = (index: number) =>
  new Date(SEED_EPOCH + index * DAY_MS).toISOString();

export function seedAsCda(whatsappNumber: string): {
  entries: CdaEntry[];
  assets: CdaAsset[];
} {
  const { entries, assets } = seedContent(whatsappNumber);
  return {
    entries: entries.map((e, index) => ({
      sys: {
        id: e.id,
        type: "Entry",
        contentType: { sys: { id: e.contentType } },
        createdAt: seedTimestamp(index),
        updatedAt: seedTimestamp(index),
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
          url: fixtureImagePath(a.id),
          contentType: "image/png",
          details: { image: { width: a.width, height: a.height } },
        },
      },
    })),
  };
}
