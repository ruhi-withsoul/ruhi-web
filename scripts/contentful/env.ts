import { z } from "zod";
import { WHATSAPP_NUMBER_PATTERN } from "../../src/config/patterns.ts";

/**
 * Env for the Contentful scripts. Loaded by `node --env-file-if-exists`
 * from .env.local / .env (see package.json). The management token lives
 * only here: app code never reads it.
 */
const schema = z.object({
  CONTENTFUL_SPACE_ID: z.string().min(1),
  CONTENTFUL_ENVIRONMENT: z
    .string()
    .optional()
    .transform((value) => value || "master"),
  CONTENTFUL_MANAGEMENT_TOKEN: z.string().min(1),
  NEXT_PUBLIC_WHATSAPP_NUMBER: z
    .string()
    .regex(WHATSAPP_NUMBER_PATTERN)
    .optional(),
});

export type ScriptEnv = z.infer<typeof schema>;

export function loadScriptEnv(): ScriptEnv {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    console.error(
      `Missing or invalid settings in .env.local:\n${z.prettifyError(result.error)}\n` +
        "See .env.example (CONTENTFUL_MANAGEMENT_TOKEN is a personal access token).",
    );
    process.exit(1);
  }
  return result.data;
}
