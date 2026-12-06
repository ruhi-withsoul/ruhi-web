/*
 * Sign-in, for client components. Safe in the browser: it uses only the
 * publishable key, and row level security guards the data.
 */
export {
  sendSignInCode,
  startGoogleSignIn,
  verifySignInCode,
} from "./supabase/browser-auth";
export type { SignInProblem, SignInResult } from "./types";
