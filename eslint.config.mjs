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
      "no-restricted-imports": ["error", { paths: contentfulPackages }],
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
  // CMS boundary (docs/agents/architecture.md): outside lib/cms, import "@/lib/cms" only.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/cms/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: contentfulPackages,
          patterns: [
            {
              group: ["@/lib/cms/*", "**/lib/cms/*"],
              message:
                'Import from "@/lib/cms"; its internals may change with the CMS.',
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
