import { z } from "zod";
import { TAG, collectionTag, entryTag, pageTag, productTag } from "../tags";
import { CONTENT_TYPE, SECTION_CONTENT_TYPES } from "./content-types";

/**
 * Contentful webhook payload → cache tags to revalidate.
 *
 * Publish events carry the whole entry (with `fields.slug` per locale).
 * Unpublish/delete events carry only `sys`, so the slug is unknown; the
 * `entry:<id>` tag still reaches the right cache entries.
 */

const payloadSchema = z.object({
  sys: z.object({
    id: z.string(),
    type: z.string(),
    contentType: z.object({ sys: z.object({ id: z.string() }) }).optional(),
  }),
  fields: z
    .object({ slug: z.record(z.string(), z.unknown()).optional() })
    .optional(),
});

const sectionTypes: ReadonlySet<string> = new Set(SECTION_CONTENT_TYPES);

/** Tags to revalidate for a webhook payload, or null if it isn't one we know. */
export function tagsForWebhook(payload: unknown): string[] | null {
  const parsed = payloadSchema.safeParse(payload);
  if (!parsed.success) return null;
  const { sys, fields } = parsed.data;

  if (sys.type === "Asset" || sys.type === "DeletedAsset") {
    return [TAG.all];
  }
  if (sys.type !== "Entry" && sys.type !== "DeletedEntry") return null;

  // Fields arrive keyed by locale; the slug isn't localised, so take the one value.
  const slug = Object.values(fields?.slug ?? {}).find(
    (value): value is string => typeof value === "string",
  );
  const contentType = sys.contentType?.sys.id;
  const tags = new Set<string>([entryTag(sys.id)]);
  const add = (...list: (string | false | undefined)[]) =>
    list.forEach((tag) => tag && tags.add(tag));

  switch (contentType) {
    case CONTENT_TYPE.siteSettings:
      add(TAG.siteSettings);
      break;
    case CONTENT_TYPE.link:
      add(TAG.siteSettings, TAG.page);
      break;
    case CONTENT_TYPE.linkGroup:
      add(TAG.siteSettings);
      break;
    case CONTENT_TYPE.page:
      add(TAG.page, slug && pageTag(slug));
      break;
    case CONTENT_TYPE.testimonial:
      add(TAG.page);
      break;
    case CONTENT_TYPE.category:
      add(TAG.category);
      break;
    case CONTENT_TYPE.product:
      add(TAG.products, slug && productTag(slug));
      break;
    case CONTENT_TYPE.productVariant:
    case CONTENT_TYPE.filling:
      add(TAG.product, TAG.products);
      break;
    case CONTENT_TYPE.collection:
      add(
        TAG.collection,
        slug && collectionTag(slug),
        TAG.product,
        TAG.products,
      );
      break;
    default:
      if (contentType && sectionTypes.has(contentType)) add(TAG.page);
      // SEO entries and anything new: refresh everything rather than miss it.
      else add(TAG.all);
  }
  return [...tags];
}
