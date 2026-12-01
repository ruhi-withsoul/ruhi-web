import { z } from "zod";

/**
 * Raw Content Delivery API shapes, validated only as far as the envelope.
 * Field contents are validated per content type in mappers.ts.
 */

export const linkSchema = z.object({
  sys: z.object({
    type: z.literal("Link"),
    linkType: z.enum(["Entry", "Asset"]),
    id: z.string(),
  }),
});

export type RawLink = z.infer<typeof linkSchema>;

const fieldsSchema = z.record(z.string(), z.unknown());

export const rawEntrySchema = z.object({
  sys: z.object({
    id: z.string(),
    type: z.literal("Entry"),
    contentType: z.object({ sys: z.object({ id: z.string() }) }),
    // ISO 8601. The CDA always sends them; hand-built test entries may not.
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  }),
  fields: fieldsSchema,
});

export type RawEntry = z.infer<typeof rawEntrySchema>;

export const rawAssetSchema = z.object({
  sys: z.object({ id: z.string(), type: z.literal("Asset") }),
  fields: fieldsSchema,
});

export type RawAsset = z.infer<typeof rawAssetSchema>;

/** GET /entries response. `includes` holds every linked entry and asset once. */
export const entryCollectionSchema = z.object({
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
  items: z.array(rawEntrySchema),
  includes: z
    .object({
      Entry: z.array(rawEntrySchema).optional(),
      Asset: z.array(rawAssetSchema).optional(),
    })
    .optional(),
});

export type EntryCollection = z.infer<typeof entryCollectionSchema>;
