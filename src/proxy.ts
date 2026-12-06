import type { NextRequest } from "next/server";
import { refreshSession } from "@/lib/db/proxy";

/**
 * Keeps the sign-in session fresh before /account and /admin render
 * (Server Components can't write cookies). Only there: every other page is static
 * and never reads the session, so it doesn't pay for this.
 */
export function proxy(request: NextRequest) {
  return refreshSession(request);
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
