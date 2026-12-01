import {
  linkSchema,
  type EntryCollection,
  type RawAsset,
  type RawEntry,
} from "./raw";

/**
 * Looks up linked entries and assets in a response. A link that cannot be
 * resolved (a draft, an archived or deleted entry, or beyond the `include`
 * depth) resolves to null: callers treat it as "not there".
 */
export type Resolver = {
  entry(link: unknown): RawEntry | null;
  asset(link: unknown): RawAsset | null;
};

/** Build a resolver over a response's items and includes. */
export function createResolver(response: EntryCollection): Resolver {
  const entries = new Map<string, RawEntry>();
  for (const entry of [
    ...response.items,
    ...(response.includes?.Entry ?? []),
  ]) {
    entries.set(entry.sys.id, entry);
  }
  const assets = new Map<string, RawAsset>();
  for (const asset of response.includes?.Asset ?? []) {
    assets.set(asset.sys.id, asset);
  }

  return {
    entry(link) {
      const parsed = linkSchema.safeParse(link);
      if (!parsed.success || parsed.data.sys.linkType !== "Entry") return null;
      return entries.get(parsed.data.sys.id) ?? null;
    },
    asset(link) {
      const parsed = linkSchema.safeParse(link);
      if (!parsed.success || parsed.data.sys.linkType !== "Asset") return null;
      return assets.get(parsed.data.sys.id) ?? null;
    },
  };
}
