import { createClient, type PlainClientAPI } from "contentful-management";
import type { ScriptEnv } from "./env.ts";

/** The locale the content model and seed use. */
export const LOCALE = "en-IN";

/**
 * Content Management API client. Throttled below the CMA rate limit (about
 * 7–10 requests a second, depending on plan); 429s are retried by the SDK.
 */
export function cmaClient(env: ScriptEnv): PlainClientAPI {
  return createClient(
    { accessToken: env.CONTENTFUL_MANAGEMENT_TOKEN, throttle: 5 },
    {
      type: "plain",
      defaults: {
        spaceId: env.CONTENTFUL_SPACE_ID,
        environmentId: env.CONTENTFUL_ENVIRONMENT,
      },
    },
  );
}

/** True if a CMA call failed because the thing doesn't exist. */
export function isNotFound(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if ("name" in error && error.name === "NotFound") return true;
  try {
    return (JSON.parse(error.message) as { status?: number }).status === 404;
  } catch {
    return false;
  }
}
