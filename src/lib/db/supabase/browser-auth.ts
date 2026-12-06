import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/config/env";
import type { SignInResult } from "../types";
import { signInProblem } from "./auth-errors";

/*
 * Sign-in runs in the browser, so Supabase's per-IP limits apply to each
 * customer, not to our server (which every customer would share). The
 * session lands in cookies, where the server reads it.
 */

let client: SupabaseClient | null = null;

function browserClient(): SupabaseClient {
  client ??= createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
  return client;
}

async function attempt(
  call: () => Promise<{ error: { code?: string; status?: number } | null }>,
): Promise<SignInResult> {
  try {
    const { error } = await call();
    return error ? { ok: false, problem: signInProblem(error) } : { ok: true };
  } catch {
    return { ok: false, problem: "failed" };
  }
}

/**
 * Email a one-time code. A new email makes a new account, so signing in
 * and signing up are the same step. `callbackUrl` is where the email's
 * link (if the template has one) lands.
 */
export function sendSignInCode(
  email: string,
  callbackUrl: string,
): Promise<SignInResult> {
  return attempt(() =>
    browserClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: callbackUrl },
    }),
  );
}

/** Check the emailed code; on success the session cookies are set. */
export function verifySignInCode(
  email: string,
  code: string,
): Promise<SignInResult> {
  return attempt(() =>
    browserClient().auth.verifyOtp({ email, token: code, type: "email" }),
  );
}

/**
 * Leave for Google's sign-in. It comes back to `callbackUrl`
 * (/auth/callback), which finishes on the server.
 */
export function startGoogleSignIn(callbackUrl: string): Promise<SignInResult> {
  return attempt(() =>
    browserClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl },
    }),
  );
}
