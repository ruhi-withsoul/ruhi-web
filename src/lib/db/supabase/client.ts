import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/config/env";

let client: SupabaseClient | null = null;

/**
 * The server's Supabase client, with the secret key: it bypasses row level
 * security, so it must never reach a browser ("server-only" makes that a
 * build error). No session: the server acts as itself, not as a customer.
 */
export function getServerClient(): SupabaseClient {
  if (client) return client;
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_SECRET_KEY;
  // env.ts refuses DB_SOURCE=supabase without both, so this is a wiring bug.
  if (!url || !key) throw new Error("[db] Supabase is not configured");
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
