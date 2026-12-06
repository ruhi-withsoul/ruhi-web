import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirror the @/* alias from tsconfig.json.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Node by default; component tests opt into jsdom per file
    // (`// @vitest-environment jsdom`). e2e/ is Playwright, not Vitest.
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    // Placeholders so modules that import @/config/env load under test.
    env: {
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      NEXT_PUBLIC_WHATSAPP_NUMBER: "910000000000",
      CONTENTFUL_SPACE_ID: "test-space",
      CONTENTFUL_ACCESS_TOKEN: "test-delivery-token",
      CONTENTFUL_PREVIEW_TOKEN: "test-preview-token",
      CONTENTFUL_REVALIDATE_SECRET: "test-revalidate-secret",
      CONTENTFUL_PREVIEW_SECRET: "test-preview-secret-0",
      // Unit tests never reach a database; lib/db is tested with fakes.
      DB_SOURCE: "off",
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
    },
  },
});
