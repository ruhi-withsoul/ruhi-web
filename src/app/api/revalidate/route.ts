import { revalidateTag } from "next/cache";
import { env } from "@/config/env";
import { tagsForWebhook } from "@/lib/cms";
import { secretsMatch } from "@/lib/secrets";

/** Header the Contentful webhook sends (README › Content updates). */
const SECRET_HEADER = "x-revalidate-secret";

/**
 * Contentful webhook target. Maps the changed entry or asset to cache tags
 * and expires them, so the next visitor gets fresh content.
 */
export async function POST(request: Request) {
  if (
    !secretsMatch(
      request.headers.get(SECRET_HEADER),
      env.CONTENTFUL_REVALIDATE_SECRET,
    )
  ) {
    return Response.json({ error: "Invalid secret" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Body must be JSON" }, { status: 400 });
  }

  const tags = tagsForWebhook(payload);
  if (!tags) {
    return Response.json(
      { error: "Not a Contentful entry or asset" },
      { status: 400 },
    );
  }

  // Expire now rather than serve stale: a price change should show at once.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tags });
}
