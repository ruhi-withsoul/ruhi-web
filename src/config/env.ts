import { z } from "zod";

/** Treat `FOO=` (empty, as copied from .env.example) the same as unset. */
const blankAsUnset = (value: unknown) => (value === "" ? undefined : value);

const optionalString = z.preprocess(blankAsUnset, z.string().optional());

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  NEXT_PUBLIC_WHATSAPP_NUMBER: z
    .string()
    .regex(
      /^[1-9]\d{9,14}$/,
      "Digits only, with country code and no +, e.g. 919812345678",
    ),
});

// Contentful is optional until it is wired in (Phase 2), but already typed.
const serverSchema = z.object({
  CONTENTFUL_SPACE_ID: optionalString,
  CONTENTFUL_ACCESS_TOKEN: optionalString,
  CONTENTFUL_PREVIEW_TOKEN: optionalString,
  CONTENTFUL_ENVIRONMENT: z.preprocess(
    blankAsUnset,
    z.string().default("master"),
  ),
  CONTENTFUL_REVALIDATE_SECRET: optionalString,
  // Set by Vercel; unset locally. Used to hide dev-only routes in production.
  VERCEL_ENV: z.preprocess(
    blankAsUnset,
    z.enum(["production", "preview", "development"]).optional(),
  ),
});

export const envSchema = publicSchema.extend(serverSchema.shape);

export type Env = z.infer<typeof envSchema>;
export type PublicEnv = z.infer<typeof publicSchema>;

/**
 * Validate a raw env source. Throws one readable error listing every
 * problem, so a misconfigured build fails immediately instead of at runtime.
 */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

/**
 * Validated env. Each var is read by its literal name because Next.js only
 * inlines `process.env.NEXT_PUBLIC_*` into client bundles when written out
 * in full. Server-only values are undefined in the browser; only use them
 * from server code.
 */
export const env: Env = parseEnv({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  CONTENTFUL_SPACE_ID: process.env.CONTENTFUL_SPACE_ID,
  CONTENTFUL_ACCESS_TOKEN: process.env.CONTENTFUL_ACCESS_TOKEN,
  CONTENTFUL_PREVIEW_TOKEN: process.env.CONTENTFUL_PREVIEW_TOKEN,
  CONTENTFUL_ENVIRONMENT: process.env.CONTENTFUL_ENVIRONMENT,
  CONTENTFUL_REVALIDATE_SECRET: process.env.CONTENTFUL_REVALIDATE_SECRET,
  VERCEL_ENV: process.env.VERCEL_ENV,
});
