import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

/** A same-site path only ("/shop", not "//evil.example" or a full URL). */
function safePath(value: string | null): string {
  return value && /^\/(?![/\\])/.test(value) ? value : "/";
}

/**
 * Leave draft mode and go back to the page (or home). No secret: turning
 * previews off for yourself is harmless, and the exit link must just work.
 *   /api/draft/disable?redirect=/products/cashew-pouch
 */
export async function GET(request: Request) {
  (await draftMode()).disable();
  redirect(safePath(new URL(request.url).searchParams.get("redirect")));
}
