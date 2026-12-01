/**
 * pnpm cms:migrate [--dry-run]
 *
 * Applies scripts/contentful/migrations/NNNN-*.ts in order, once each.
 * Applied migrations are recorded as entries of a small "cmsMigration"
 * content type in the space, so re-running only applies new ones.
 * Before the first migration it makes sure the default locale is en-IN.
 */
import { readdir } from "node:fs/promises";
import { runMigration, type MigrationFunction } from "contentful-migration";
import type { PlainClientAPI } from "contentful-management";
import { LOCALE, cmaClient, isNotFound } from "./cma.ts";
import { loadScriptEnv } from "./env.ts";

const TRACKER = "cmsMigration";
const MIGRATIONS_DIR = new URL("./migrations/", import.meta.url);
const dryRun = process.argv.includes("--dry-run");

async function migrationFiles(): Promise<string[]> {
  const files = await readdir(MIGRATIONS_DIR);
  return files.filter((file) => /^\d{4}-[\w-]+\.ts$/.test(file)).sort();
}

/**
 * Make en-IN the default locale. A new space starts with en-US; we rename it
 * only while the space is still empty, so no content is re-keyed under anyone.
 */
async function ensureLocale(client: PlainClientAPI): Promise<void> {
  const { items } = await client.locale.getMany({ query: {} });
  const current = items.find((locale) => locale.default);
  if (current?.code === LOCALE) return;

  const { total } = await client.entry.getMany({ query: { limit: 0 } });
  if (!current || total > 0 || items.some((l) => l.code === LOCALE)) {
    throw new Error(
      `The default locale is ${current?.code ?? "unknown"}, not ${LOCALE}. ` +
        `Change it in Contentful (Settings → Locales → ${current?.code} → set code to ${LOCALE}), then run again.`,
    );
  }
  console.log(`Default locale: ${current.code} → ${LOCALE} (space is empty).`);
  if (dryRun) return;
  // Send only the writable fields: echoing back read-only ones such as
  // internal_code fails validation. (The SDK reads sys.version for locking.)
  const { sys, optional, contentDeliveryApi, contentManagementApi } = current;
  await client.locale.update({ localeId: sys.id }, {
    sys,
    code: LOCALE,
    name: "English (India)",
    optional,
    contentDeliveryApi,
    contentManagementApi,
  } as typeof current);
}

/** Create the tracker content type if this is the first run. */
async function ensureTracker(client: PlainClientAPI): Promise<void> {
  try {
    await client.contentType.get({ contentTypeId: TRACKER });
    return;
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
  console.log(
    `Creating the ${TRACKER} content type (records applied migrations).`,
  );
  if (dryRun) return;
  const created = await client.contentType.createWithId(
    { contentTypeId: TRACKER },
    {
      name: "Website setup (do not edit)",
      description:
        "Kept by the website's setup scripts to remember which content model changes have run. Please leave these alone.",
      displayField: "name",
      fields: [
        {
          id: "name",
          name: "Migration",
          type: "Symbol",
          required: true,
          localized: false,
          validations: [{ unique: true }],
        },
        {
          id: "appliedAt",
          name: "Applied at",
          type: "Date",
          required: true,
          localized: false,
        },
      ],
    },
  );
  await client.contentType.publish({ contentTypeId: TRACKER }, created);
}

async function appliedMigrations(client: PlainClientAPI): Promise<Set<string>> {
  try {
    const { items } = await client.entry.getMany({
      query: { content_type: TRACKER, limit: 1000 },
    });
    return new Set(
      items.map((item) => String(item.fields.name?.[LOCALE] ?? "")),
    );
  } catch (error) {
    // Dry run on a fresh space: the tracker doesn't exist yet.
    if (dryRun) return new Set();
    throw error;
  }
}

async function main() {
  const env = loadScriptEnv();
  const client = cmaClient(env);
  console.log(
    `Space ${env.CONTENTFUL_SPACE_ID} · environment ${env.CONTENTFUL_ENVIRONMENT}${dryRun ? " · dry run" : ""}`,
  );

  await ensureLocale(client);
  await ensureTracker(client);
  const applied = await appliedMigrations(client);
  const pending = (await migrationFiles()).filter((file) => !applied.has(file));

  if (pending.length === 0) {
    console.log("Content model is up to date.");
    return;
  }
  console.log(`To apply: ${pending.join(", ")}`);
  if (dryRun) return;

  for (const file of pending) {
    console.log(`\n▸ ${file}`);
    const migration = (await import(new URL(file, MIGRATIONS_DIR).href)) as {
      default: MigrationFunction;
    };
    await runMigration({
      migrationFunction: migration.default,
      spaceId: env.CONTENTFUL_SPACE_ID,
      environmentId: env.CONTENTFUL_ENVIRONMENT,
      accessToken: env.CONTENTFUL_MANAGEMENT_TOKEN,
      yes: true,
    });
    const entry = await client.entry.create(
      { contentTypeId: TRACKER },
      {
        fields: {
          name: { [LOCALE]: file },
          appliedAt: { [LOCALE]: new Date().toISOString() },
        },
      },
    );
    await client.entry.publish({ entryId: entry.sys.id }, entry);
    console.log(`✓ ${file} applied and recorded.`);
  }
}

main().catch((error: unknown) => {
  console.error(
    `\nMigration stopped: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
});
