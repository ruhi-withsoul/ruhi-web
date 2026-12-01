import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { env } from "@/config/env";
import { SLUG_PATTERN } from "@/config/patterns";
import { PREVIEWABLE_TYPES, resolvePreviewPath } from "@/lib/cms";
import { secretsMatch } from "@/lib/secrets";

const querySchema = z.object({
  type: z.enum(PREVIEWABLE_TYPES),
  slug: z.string().regex(SLUG_PATTERN),
});

/**
 * Turn on draft mode and open the entry's page. Contentful's "Open preview"
 * calls this (README › Previewing drafts):
 *   /api/draft?secret=…&type=product&slug={entry.fields.slug}
 *
 * The redirect target is built from the entry we find, never taken from the
 * query, so this can't be used as an open redirect.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (!secretsMatch(params.get("secret"), env.CONTENTFUL_PREVIEW_SECRET)) {
    return new Response("Invalid secret", { status: 401 });
  }

  const query = querySchema.safeParse({
    type: params.get("type"),
    slug: params.get("slug"),
  });
  if (!query.success) {
    return new Response(
      `Expected type (${PREVIEWABLE_TYPES.join(", ")}) and a slug`,
      { status: 400 },
    );
  }

  const path = await resolvePreviewPath(query.data.type, query.data.slug);
  if (!path) {
    return new Response(
      `No ${query.data.type} with slug "${query.data.slug}"`,
      {
        status: 404,
      },
    );
  }

  (await draftMode()).enable();
  redirect(path);
}
