import { NextResponse, type NextRequest } from "next/server";
import { finishSignIn } from "@/lib/db";
import { routes, safeNextPath } from "@/lib/routes";

/**
 * Google and sign-in email links land here with a one-time code. Swap it
 * for a session (cookies), then go on to `next`, a path on this site.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));
  if (code && (await finishSignIn(code))) {
    return NextResponse.redirect(new URL(next, origin));
  }
  const retry = new URL(routes.signIn, origin);
  retry.searchParams.set("error", "callback");
  retry.searchParams.set("next", next);
  return NextResponse.redirect(retry);
}
