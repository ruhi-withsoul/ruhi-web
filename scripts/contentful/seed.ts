/**
 * pnpm cms:seed [--dry-run]
 *
 * Fills a fresh space with starter content (seed/content.ts) and generated
 * placeholder images. Idempotent: every entry and asset has a fixed ID, and
 * anything that already exists is left as it is, so editors' changes are
 * never overwritten. Entries marked `draft` (policy pages) are created but
 * not published, for the owner to review. The one exception is `backfill`: a field added by a
 * later migration is filled in on an existing entry while it is still empty.
 * Throttled under the CMA rate limit (see cma.ts).
 *
 * --dry-run touches nothing in Contentful: it writes the placeholder images
 * to scripts/contentful/.cache/placeholders and lists what would be created.
 */
import { mkdir, writeFile } from "node:fs/promises";
import type { PlainClientAPI } from "contentful-management";
import { CONTENT_TYPE } from "../../src/lib/cms/contentful/content-types.ts";
import { LOCALE, cmaClient, isNotFound } from "./cma.ts";
import { loadScriptEnv } from "./env.ts";
import {
  seedContent,
  type FieldValue,
  type SeedAsset,
  type SeedEntry,
} from "./seed/content.ts";
import { loadFont, placeholderImage } from "./seed/placeholder.ts";

const dryRun = process.argv.includes("--dry-run");
const PREVIEW_DIR = new URL("./.cache/placeholders/", import.meta.url);

type Font = Awaited<ReturnType<typeof loadFont>>;

/** Seed values → CMA field values: links become Link objects. */
function toCma(value: FieldValue): unknown {
  if (Array.isArray(value)) return value.map((item) => toCma(item));
  if (typeof value === "object" && "ref" in value) {
    return { sys: { type: "Link", linkType: "Entry", id: value.ref } };
  }
  if (typeof value === "object" && "asset" in value) {
    return { sys: { type: "Link", linkType: "Asset", id: value.asset } };
  }
  return value;
}

function localise(fields: SeedEntry["fields"]) {
  return Object.fromEntries(
    Object.entries(fields)
      .filter((entry): entry is [string, FieldValue] => entry[1] !== undefined)
      .map(([key, value]) => [key, { [LOCALE]: toCma(value) }]),
  );
}

async function exists(get: () => Promise<unknown>): Promise<boolean> {
  try {
    await get();
    return true;
  } catch (error) {
    if (isNotFound(error)) return false;
    throw error;
  }
}

async function seedAsset(
  client: PlainClientAPI,
  seed: SeedAsset,
  font: Font,
): Promise<boolean> {
  if (await exists(() => client.asset.get({ assetId: seed.id }))) return false;
  const png = await placeholderImage(seed.label, seed.width, seed.height, font);
  const upload = (await client.upload.create(
    {},
    {
      file: png.buffer.slice(
        png.byteOffset,
        png.byteOffset + png.byteLength,
      ) as ArrayBuffer,
    },
  )) as { sys: { id: string } };
  const created = await client.asset.createWithId(
    { assetId: seed.id },
    {
      fields: {
        title: { [LOCALE]: seed.title },
        description: { [LOCALE]: seed.description },
        file: {
          [LOCALE]: {
            contentType: "image/png",
            fileName: `${seed.id}.png`,
            uploadFrom: {
              sys: { type: "Link", linkType: "Upload", id: upload.sys.id },
            },
          },
        },
      },
    },
  );
  const processed = await client.asset.processForAllLocales({}, created);
  await client.asset.publish({ assetId: seed.id }, processed);
  return true;
}

/** Create the entry if missing. Returns true if it was created. */
async function createEntry(
  client: PlainClientAPI,
  seed: SeedEntry,
): Promise<boolean> {
  if (await exists(() => client.entry.get({ entryId: seed.id }))) return false;
  await client.entry.createWithId(
    { contentTypeId: seed.contentType, entryId: seed.id },
    { fields: localise(seed.fields) },
  );
  return true;
}

/**
 * Fill in a seed entry's `backfill` fields that are empty on the existing
 * entry. Publishes only if the entry had no unpublished edits, so an
 * editor's draft is never pushed live by the seed. Returns the filled fields.
 */
async function backfillEntry(
  client: PlainClientAPI,
  seed: SeedEntry,
): Promise<string[]> {
  if (!seed.backfill?.length) return [];
  const entry = await client.entry.get({ entryId: seed.id });
  const values = localise(seed.fields);
  const missing = seed.backfill.filter(
    (id) => entry.fields[id] === undefined && values[id] !== undefined,
  );
  if (missing.length === 0) return [];
  // A published entry with no pending edits is at publishedVersion + 1.
  const clean =
    entry.sys.publishedVersion !== undefined &&
    entry.sys.version === entry.sys.publishedVersion + 1;
  for (const id of missing) entry.fields[id] = values[id];
  const updated = await client.entry.update({ entryId: seed.id }, entry);
  if (clean) await client.entry.publish({ entryId: seed.id }, updated);
  else {
    console.log(
      `  ! ${seed.id} has unpublished edits; filled ${missing.join(", ")} but left it as a draft. Review and publish it in Contentful.`,
    );
  }
  return missing;
}

async function publishEntry(client: PlainClientAPI, id: string): Promise<void> {
  const entry = await client.entry.get({ entryId: id });
  await client.entry.publish({ entryId: id }, entry);
}

async function dryRunReport(
  assets: SeedAsset[],
  entries: SeedEntry[],
  font: Font,
) {
  await mkdir(PREVIEW_DIR, { recursive: true });
  for (const seed of assets) {
    await writeFile(
      new URL(`${seed.id}.png`, PREVIEW_DIR),
      await placeholderImage(seed.label, seed.width, seed.height, font),
    );
  }
  console.log(
    `Wrote ${assets.length} placeholder images to ${PREVIEW_DIR.pathname}`,
  );
  const counts = new Map<string, number>();
  for (const entry of entries)
    counts.set(entry.contentType, (counts.get(entry.contentType) ?? 0) + 1);
  console.log("Would create (if missing):");
  for (const [type, count] of counts)
    console.log(`  ${String(count).padStart(3)} × ${type}`);
}

async function main() {
  const font = await loadFont();
  if (dryRun) {
    // No Contentful access needed: preview the images and the plan.
    const { assets, entries } = seedContent(
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "910000000000",
    );
    await dryRunReport(assets, entries, font);
    return;
  }

  const env = loadScriptEnv();
  if (!env.NEXT_PUBLIC_WHATSAPP_NUMBER) {
    throw new Error(
      "Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local: it becomes the WhatsApp number in Site settings.",
    );
  }
  const { assets, entries } = seedContent(env.NEXT_PUBLIC_WHATSAPP_NUMBER);
  const client = cmaClient(env);
  console.log(
    `Seeding space ${env.CONTENTFUL_SPACE_ID} · environment ${env.CONTENTFUL_ENVIRONMENT}`,
  );
  if (
    !(await exists(() =>
      client.contentType.get({ contentTypeId: CONTENT_TYPE.product }),
    ))
  ) {
    throw new Error(
      "The content model isn't there yet. Run pnpm cms:migrate first.",
    );
  }

  let createdAssets = 0;
  for (const seed of assets) {
    if (await seedAsset(client, seed, font)) {
      createdAssets += 1;
      console.log(`  + image ${seed.id}`);
    }
  }

  // Create every entry first, then publish: links between them (including
  // product ↔ collection both ways) are all resolvable by publish time.
  const created: string[] = [];
  for (const seed of entries) {
    if (await createEntry(client, seed)) {
      created.push(seed.id);
      console.log(`  + ${seed.contentType} ${seed.id}`);
    }
  }
  // Drafts (policy pages) are left for the owner to review and publish.
  const drafts = new Set(entries.filter((e) => e.draft).map((e) => e.id));
  for (const id of created) {
    if (!drafts.has(id)) await publishEntry(client, id);
  }

  // After publishing, so backfilled links point at published entries.
  let backfilled = 0;
  for (const seed of entries) {
    if (created.includes(seed.id)) continue;
    const filled = await backfillEntry(client, seed);
    if (filled.length > 0) {
      backfilled += 1;
      console.log(`  ~ ${seed.contentType} ${seed.id}: ${filled.join(", ")}`);
    }
  }

  const skipped =
    assets.length - createdAssets + entries.length - created.length;
  const newDrafts = created.filter((id) => drafts.has(id));
  console.log(
    `\nDone. Created and published ${createdAssets} images and ${created.length - newDrafts.length} entries; filled new fields on ${backfilled}; ${skipped} already existed.`,
  );
  if (newDrafts.length > 0) {
    console.log(
      `Left ${newDrafts.length} drafts to review and publish in Contentful:\n${newDrafts.map((id) => `  · ${id}`).join("\n")}`,
    );
  }
}

main().catch((error: unknown) => {
  console.error(
    `\nSeed stopped: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
});
