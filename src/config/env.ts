import { z } from "zod";
import { WHATSAPP_NUMBER_PATTERN } from "./patterns";

/** Treat `FOO=` (empty, as copied from .env.example) the same as unset. */
const blankAsUnset = (value: unknown) => (value === "" ? undefined : value);

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  NEXT_PUBLIC_WHATSAPP_NUMBER: z
    .string()
    .regex(
      WHATSAPP_NUMBER_PATTERN,
      "Digits only, with country code and no +, e.g. 919812345678",
    ),
  // Public by design: sign-in runs in the browser. Row level security, not
  // secrecy, protects the data (supabase/migrations).
  NEXT_PUBLIC_SUPABASE_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1, "Supabase → Project Settings → API keys → Publishable key"),
});

const requiredString = z.preprocess(blankAsUnset, z.string());

// Shared secrets travel in URLs and headers; too short is guessable.
const secret = z.preprocess(
  blankAsUnset,
  z.string().min(16, "Use at least 16 random characters"),
);

// Server-only. CONTENTFUL_MANAGEMENT_TOKEN is deliberately absent: only the
// scripts in scripts/contentful use it, and app code must never see it.
const serverSchema = z.object({
  CONTENTFUL_SPACE_ID: requiredString,
  CONTENTFUL_ACCESS_TOKEN: requiredString,
  CONTENTFUL_PREVIEW_TOKEN: requiredString,
  CONTENTFUL_ENVIRONMENT: z.preprocess(
    blankAsUnset,
    z.string().default("master"),
  ),
  CONTENTFUL_REVALIDATE_SECRET: secret,
  CONTENTFUL_PREVIEW_SECRET: secret,
  // Set by Vercel; unset locally. Used to hide dev-only routes in production.
  VERCEL_ENV: z.preprocess(
    blankAsUnset,
    z.enum(["production", "preview", "development"]).optional(),
  ),
  // "fixtures" serves the seed content from memory instead of Contentful:
  // CI builds and end-to-end tests only (no network, no API quota).
  CMS_SOURCE: z.preprocess(
    blankAsUnset,
    z.enum(["contentful", "fixtures"]).default("contentful"),
  ),
  // "off" saves no orders (checkout still works): CI and e2e tests only.
  DB_SOURCE: z.preprocess(
    blankAsUnset,
    z.enum(["supabase", "off"]).default("supabase"),
  ),
  // Required when DB_SOURCE is "supabase" (checked below). Never public: it
  // bypasses row level security.
  SUPABASE_SECRET_KEY: z.preprocess(blankAsUnset, z.string().optional()),
});

const envSchema = publicSchema
  .extend(serverSchema.shape)
  .refine(
    (env) =>
      !(env.CMS_SOURCE === "fixtures" && env.VERCEL_ENV === "production"),
    {
      message: "CMS_SOURCE=fixtures is for CI and tests, never production",
      path: ["CMS_SOURCE"],
    },
  )
  .refine(
    (env) => !(env.DB_SOURCE === "off" && env.VERCEL_ENV === "production"),
    {
      message: "DB_SOURCE=off is for CI and tests, never production",
      path: ["DB_SOURCE"],
    },
  )
  .refine((env) => env.DB_SOURCE === "off" || env.SUPABASE_SECRET_KEY, {
    message:
      "Required unless DB_SOURCE=off (Supabase → Project Settings → API keys)",
    path: ["SUPABASE_SECRET_KEY"],
  });

export type Env = z.infer<typeof envSchema>;
type PublicEnv = z.infer<typeof publicSchema>;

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

/** Validate only the public vars (what a browser bundle can see). */
export function parsePublicEnv(
  source: Record<string, string | undefined>,
): PublicEnv {
  const result = publicSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

const source = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  CONTENTFUL_SPACE_ID: process.env.CONTENTFUL_SPACE_ID,
  CONTENTFUL_ACCESS_TOKEN: process.env.CONTENTFUL_ACCESS_TOKEN,
  CONTENTFUL_PREVIEW_TOKEN: process.env.CONTENTFUL_PREVIEW_TOKEN,
  CONTENTFUL_ENVIRONMENT: process.env.CONTENTFUL_ENVIRONMENT,
  CONTENTFUL_REVALIDATE_SECRET: process.env.CONTENTFUL_REVALIDATE_SECRET,
  CONTENTFUL_PREVIEW_SECRET: process.env.CONTENTFUL_PREVIEW_SECRET,
  VERCEL_ENV: process.env.VERCEL_ENV,
  CMS_SOURCE: process.env.CMS_SOURCE,
  DB_SOURCE: process.env.DB_SOURCE,
  SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
};

/**
 * Validated env. Each var is read by its literal name because Next.js only
 * inlines `process.env.NEXT_PUBLIC_*` into client bundles when written out
 * in full.
 *
 * In the browser only the public vars are validated (server vars are never
 * sent there), so the server-only fields are undefined at runtime despite
 * the type. Only read them from server code.
 */
export const env: Env =
  typeof window === "undefined"
    ? parseEnv(source)
    : // Cast is the documented trade-off above: one import for both sides.
      (parsePublicEnv(source) as Env);
