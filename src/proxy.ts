import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/db/proxy";
import { routes } from "@/lib/routes";

/**
 * Keeps the sign-in session fresh before /account and /admin render
 * (Server Components can't write cookies). Only there: every other page is static
 * and never reads the session, so it doesn't pay for this.
 *
 * Signed out, it redirects to sign in here rather than in the page: a
 * redirect from inside the page's Suspense first showed an empty page
 * (footer under the header) for a moment. The pages still check too.
 */
export async function proxy(request: NextRequest) {
  const { response, signedIn } = await refreshSession(request);
  if (signedIn) return response;
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(
    new URL(routes.signInThen(pathname + search), request.url),
  );
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
