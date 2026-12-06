import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { env } from "@/config/env";

/**
 * Supabase as the customer making this request: their session cookies and
 * the publishable key, so row level security decides what they can see.
 * Reads cookies, so callers render behind <Suspense> or run in an action.
 */
export async function getSessionClient(): Promise<SupabaseClient> {
  // Request time only. With cookies alone, Next may prerender this ahead of
  // time for prefetching, and Supabase checks token expiry with Date.now(),
  // which Next refuses there. A session is never worth prefetching anyway.
  await connection();
  const store = await cookies();
  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list) => {
          try {
            for (const { name, value, options } of list) {
              store.set(name, value, options);
            }
          } catch {
            // Server Components can't set cookies. src/proxy.ts refreshes
            // the session before /account renders; actions can set them.
          }
        },
      },
    },
  );
}
