/**
 * pnpm cms:enquiry-links [--dry-run]
 *
 * Adds the ways to the wedding and large-order enquiry (/enquire) to a
 * space seeded before it existed: "Weddings" in the menu, after
 * Collections, and "Weddings and large orders" at the end of the footer's
 * Shop column. `pnpm cms:seed` only fills empty fields, so it can't add
 * them to lists that already have links.
 *
 * Idempotent: a link already there is left alone. Site settings and the
 * footer column are published only if they had no unpublished edits, so
 * an editor's draft is never pushed live; otherwise they are left as
 * drafts to review. --dry-run reads the space and says what it would do.
 */
import type { EntryProps, PlainClientAPI } from "contentful-management";
import { CONTENT_TYPE } from "../../src/lib/cms/contentful/content-types.ts";
import { LOCALE, cmaClient, isNotFound } from "./cma.ts";
import { loadScriptEnv } from "./env.ts";
import { ENQUIRY_FOOTER_LINK, ENQUIRY_NAV_LINK } from "./seed/content.ts";

const dryRun = process.argv.includes("--dry-run");

type Link = { sys: { type: "Link"; linkType: "Entry"; id: string } };
const linkTo = (id: string): Link => ({
  sys: { type: "Link", linkType: "Entry", id },
});

/** Seeded link entries are "seed-link-<id>", as seed/content.ts names them. */
const entryId = (link: { id: string }) => `seed-link-${link.id}`;

/** Published, with no edits since: safe to publish again after ours. */
function isClean(entry: EntryProps): boolean {
  return (
    entry.sys.publishedVersion !== undefined &&
    entry.sys.version === entry.sys.publishedVersion + 1
  );
}

function links(entry: EntryProps, field: string): Link[] {
  const value = entry.fields[field]?.[LOCALE];
  return Array.isArray(value) ? (value as Link[]) : [];
}

/** Create and publish the link entry, unless it is there already. */
async function ensureLink(
  client: PlainClientAPI,
  link: { id: string; label: string; url: string },
): Promise<string> {
  const id = entryId(link);
  try {
    await client.entry.get({ entryId: id });
    console.log(`  = link ${id} is there`);
    return id;
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
  console.log(`  + link ${id}: “${link.label}” → ${link.url}`);
  if (dryRun) return id;
  const created = await client.entry.createWithId(
    { contentTypeId: CONTENT_TYPE.link, entryId: id },
    {
      fields: {
        label: { [LOCALE]: link.label },
        url: { [LOCALE]: link.url },
      },
    },
  );
  await client.entry.publish({ entryId: id }, created);
  return id;
}

/**
 * Put `linkId` into `field` of `entry` at `index` (clamped), unless it is
 * in already. Saves, and publishes if the entry was clean.
 */
async function insertLink(
  client: PlainClientAPI,
  entry: EntryProps,
  field: string,
  linkId: string,
  index: number,
  what: string,
): Promise<void> {
  const current = links(entry, field);
  if (current.some((link) => link.sys.id === linkId)) {
    console.log(`  = ${what} has it already`);
    return;
  }
  const at = Math.max(0, Math.min(index, current.length));
  console.log(
    `  ~ ${what}: add at position ${at + 1} of ${current.length + 1}`,
  );
  if (dryRun) return;
  const clean = isClean(entry);
  const next = [...current.slice(0, at), linkTo(linkId), ...current.slice(at)];
  entry.fields[field] = { ...entry.fields[field], [LOCALE]: next };
  const updated = await client.entry.update({ entryId: entry.sys.id }, entry);
  if (clean) await client.entry.publish({ entryId: entry.sys.id }, updated);
  else {
    console.log(
      `  ! ${entry.sys.id} had unpublished edits: saved as a draft. Review and publish it in Contentful.`,
    );
  }
}

/** Where a link's target is, if it is a plain URL link. */
async function urlOf(
  client: PlainClientAPI,
  link: Link,
): Promise<string | undefined> {
  try {
    const entry = await client.entry.get({ entryId: link.sys.id });
    const url = entry.fields.url?.[LOCALE];
    return typeof url === "string" ? url : undefined;
  } catch {
    return undefined;
  }
}

async function main() {
  const env = loadScriptEnv();
  const client = cmaClient(env);
  console.log(
    `${dryRun ? "Dry run on" : "Updating"} space ${env.CONTENTFUL_SPACE_ID} · environment ${env.CONTENTFUL_ENVIRONMENT}`,
  );

  const settingsList = await client.entry.getMany({
    query: { content_type: CONTENT_TYPE.siteSettings, limit: 2 },
  });
  const [settings] = settingsList.items;
  if (!settings || settingsList.items.length > 1) {
    throw new Error("Expected exactly one Site settings entry.");
  }

  // The menu: after Collections, else second to last (before Contact).
  const navId = await ensureLink(client, ENQUIRY_NAV_LINK);
  const nav = links(settings, "navLinks");
  let after = -1;
  for (const [index, link] of nav.entries()) {
    if ((await urlOf(client, link)) === "/collections") after = index;
  }
  await insertLink(
    client,
    settings,
    "navLinks",
    navId,
    after >= 0 ? after + 1 : nav.length - 1,
    "menu",
  );

  // The footer's Shop column, at the end.
  const footerId = await ensureLink(client, ENQUIRY_FOOTER_LINK);
  let shop: EntryProps | undefined;
  for (const group of links(settings, "footerLinkGroups")) {
    const entry = await client.entry.get({ entryId: group.sys.id });
    if (entry.fields.title?.[LOCALE] === "Shop") shop = entry;
  }
  if (!shop) {
    console.log(
      "  ! No footer column titled “Shop”: add the footer link by hand.",
    );
  } else if (links(shop, "links").length >= 8) {
    console.log(
      "  ! The Shop column has 8 links, the most it holds: add the footer link by hand.",
    );
  } else {
    await insertLink(
      client,
      shop,
      "links",
      footerId,
      Number.MAX_SAFE_INTEGER,
      "footer Shop column",
    );
  }

  console.log(dryRun ? "\nDry run: nothing changed." : "\nDone.");
}

main().catch((error: unknown) => {
  console.error(
    `\nStopped: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
});
