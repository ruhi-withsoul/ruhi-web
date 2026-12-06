import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Contentful SDKs are for scripts/contentful only; the site talks to the
// Delivery API through src/lib/cms/contentful.
const contentfulPackages = [
  {
    name: "contentful-management",
    message:
      "The Management API is for scripts/contentful only, never app code.",
  },
  {
    name: "contentful-migration",
    message: "Migrations live in scripts/contentful/migrations.",
  },
  {
    name: "contentful",
    message: "Use @/lib/cms. Only src/lib/cms/contentful talks to Contentful.",
  },
];

const supabasePackages = ["@supabase/supabase-js", "@supabase/ssr"].map(
  (name) => ({
    name,
    message: 'Use "@/lib/db". Only src/lib/db/supabase talks to Supabase.',
  }),
);

const cmsInternals = {
  group: ["@/lib/cms/*", "**/lib/cms/*"],
  message: 'Import from "@/lib/cms"; its internals may change with the CMS.',
};

// Three doors in: "@/lib/db" (server), its browser sign-in and the proxy hook.
const dbInternals = {
  group: ["@/lib/db/*", "**/lib/db/*", "!@/lib/db/browser", "!@/lib/db/proxy"],
  message:
    'Import from "@/lib/db"; its internals may change with the database.',
};

/** no-restricted-imports for `files`, replacing any earlier setting. */
const restrictImports = (files, { paths, patterns }) => ({
  files,
  rules: { "no-restricted-imports": ["error", { paths, patterns }] },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      // `const { drop, ...rest } = props` is how a prop is left out.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { ignoreRestSiblings: true },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "MemberExpression[property.name='CONTENTFUL_MANAGEMENT_TOKEN']",
          message:
            "The management token is for local scripts only. App code must never read it.",
        },
      ],
    },
  },
  // Boundaries (docs/agents/architecture.md): outside lib/cms import "@/lib/cms"
  // only; outside lib/db import "@/lib/db" only; Supabase only in lib/db/supabase.
  // Later blocks replace the rule for the files they match.
  restrictImports(["src/**/*.{ts,tsx}"], {
    paths: [...contentfulPackages, ...supabasePackages],
    patterns: [cmsInternals, dbInternals],
  }),
  restrictImports(["src/lib/cms/**"], {
    paths: [...contentfulPackages, ...supabasePackages],
    patterns: [dbInternals],
  }),
  restrictImports(["src/lib/db/**"], {
    paths: [...contentfulPackages, ...supabasePackages],
    patterns: [cmsInternals],
  }),
  restrictImports(["src/lib/db/supabase/**"], {
    paths: contentfulPackages,
    patterns: [cmsInternals],
  }),
]);

export default eslintConfig;
