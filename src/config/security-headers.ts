import { CMS_HOSTS } from "./cms-hosts";

/**
 * Response headers for every route (next.config.ts › headers).
 *
 * The CSP has no nonces: a nonce needs every page rendered per request,
 * which would turn off the static shells (Partial Prerendering) the site
 * is built on. So inline scripts are allowed ('unsafe-inline', Next's
 * documented "without nonces" setup) and everything else is locked to
 * this origin plus the few hosts below.
 */

type Options = {
  /** `next dev`: React needs eval for its error overlays. */
  dev: boolean;
  /**
   * Served over HTTPS (on Vercel). Only then upgrade http:// URLs: on plain
   * http (`next start` locally and in CI) the upgrade turns same-site
   * redirects, like a prefetch of /account sent to sign in, into failed
   * https requests.
   */
  https?: boolean;
  /** A Vercel preview deployment: the Vercel toolbar loads from vercel.live. */
  vercelPreview: boolean;
  /** The Supabase project URL: sign-in talks to its Auth API from the browser. */
  supabaseUrl?: string;
};

/** Vercel Web Analytics' debug script in development; in production it is same-origin (/_vercel/insights). */
const VERCEL_SCRIPTS = "https://va.vercel-scripts.com";
/** The comments toolbar on preview deployments. */
const VERCEL_LIVE = "https://vercel.live";

export function contentSecurityPolicy({
  dev,
  https = false,
  vercelPreview,
  supabaseUrl,
}: Options): string {
  const preview = (...sources: string[]) => (vercelPreview ? sources : []);
  const supabase = supabaseUrl ? [new URL(supabaseUrl).origin] : [];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(dev ? ["'unsafe-eval'"] : []),
      VERCEL_SCRIPTS,
      ...preview(VERCEL_LIVE),
    ],
    "style-src": ["'self'", "'unsafe-inline'", ...preview(VERCEL_LIVE)],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      `https://${CMS_HOSTS.images}`,
      ...preview(VERCEL_LIVE, "https://vercel.com"),
    ],
    "font-src": [
      "'self'",
      ...preview(VERCEL_LIVE, "https://assets.vercel.com"),
    ],
    "connect-src": [
      "'self'",
      VERCEL_SCRIPTS,
      ...supabase,
      ...preview(VERCEL_LIVE, "wss://ws-us3.pusher.com"),
    ],
    "frame-src": vercelPreview ? [VERCEL_LIVE] : ["'none'"],
    // The CMS editor shows the site in an iframe for live preview.
    "frame-ancestors": ["'self'", `https://${CMS_HOSTS.editor}`],
    "form-action": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
    ...(https ? { "upgrade-insecure-requests": [] } : {}),
  };
  return Object.entries(directives)
    .map(([name, sources]) => [name, ...sources].join(" "))
    .join("; ");
}

export function securityHeaders(options: Options) {
  return [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(options),
    },
    // Two years, subdomains too. Not "preload": that is hard to undo.
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
  ];
}
