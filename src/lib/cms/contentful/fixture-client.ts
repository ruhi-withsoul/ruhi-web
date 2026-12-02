import { seedAsCda } from "../../../../scripts/contentful/seed/cda.ts";
import type { ContentfulClient, EntryQuery } from "./client";
import { entryCollectionSchema } from "./raw";

/**
 * An in-memory stand-in for the Delivery API, serving the seed content
 * (scripts/contentful/seed). Only for CI builds and end-to-end tests
 * (CMS_SOURCE=fixtures): no network, no API quota, the same content
 * `pnpm cms:seed` writes. env.ts refuses it in production.
 *
 * Supports exactly the query parameters lib/cms sends; anything else
 * throws, so a new query can't silently return the wrong thing.
 */

type Entry = ReturnType<typeof seedAsCda>["entries"][number];

const field = (entry: Entry, name: string): unknown => entry.fields[name];

const linkId = (value: unknown): string | undefined => {
  if (typeof value !== "object" || value === null || !("sys" in value)) {
    return undefined;
  }
  const { sys } = value as { sys: { id?: unknown } };
  return typeof sys.id === "string" ? sys.id : undefined;
};

/** One filter per supported parameter. */
const filters: Record<string, (entry: Entry, value: string) => boolean> = {
  "sys.id[in]": (entry, value) => value.split(",").includes(entry.sys.id),
  "fields.slug": (entry, value) => field(entry, "slug") === value,
  "fields.featured": (entry, value) =>
    String(field(entry, "featured") ?? false) === value,
  "fields.category.sys.id[in]": (entry, value) => {
    const id = linkId(field(entry, "category"));
    return id !== undefined && value.split(",").includes(id);
  },
};

// Response-shaping parameters that need no filtering here: `include` (every
// linked entry is always included) and `select` (full entries are a superset).
const IGNORED = new Set(["include", "select"]);

export function createFixtureClient(whatsappNumber: string): ContentfulClient {
  const { entries, assets } = seedAsCda(whatsappNumber);

  return {
    preview: false,
    async getEntries(query: EntryQuery) {
      const { content_type, limit, order, ...rest } = query;
      let items = entries.filter(
        (e) => e.sys.contentType.sys.id === content_type,
      );
      for (const [key, value] of Object.entries(rest)) {
        if (IGNORED.has(key)) continue;
        const filter = filters[key];
        if (!filter) {
          throw new Error(`Fixture CMS: unsupported query parameter "${key}"`);
        }
        items = items.filter((entry) => filter(entry, String(value)));
      }
      if (order !== undefined) {
        if (order !== "fields.name") {
          throw new Error(`Fixture CMS: unsupported order "${order}"`);
        }
        items = items.toSorted((a, b) =>
          String(field(a, "name")).localeCompare(String(field(b, "name"))),
        );
      }
      const max = Number(limit ?? 100);
      return entryCollectionSchema.parse({
        total: items.length,
        skip: 0,
        limit: max,
        items: items.slice(0, max),
        includes: { Entry: entries, Asset: assets },
      });
    },
  };
}
