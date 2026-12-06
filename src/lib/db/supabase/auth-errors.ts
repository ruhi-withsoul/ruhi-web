import type { SignInProblem } from "../types";

/**
 * Supabase Auth error codes we put into words; the rest are "failed". A
 * Map, so a code like "toString" can't match an object's own properties.
 */
const PROBLEMS = new Map<string, SignInProblem>([
  ["over_email_send_rate_limit", "rateLimited"],
  ["over_request_rate_limit", "rateLimited"],
  ["otp_expired", "badCode"],
  ["email_address_invalid", "badEmail"],
  ["validation_failed", "badEmail"],
]);

/** A Supabase Auth error as a sign-in problem the UI can explain. */
export function signInProblem(
  error: { code?: string; status?: number } | null | undefined,
): SignInProblem {
  const known = error?.code ? PROBLEMS.get(error.code) : undefined;
  if (known) return known;
  if (error?.status === 429) return "rateLimited";
  return "failed";
}
