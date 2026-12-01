import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirror the @/* alias from tsconfig.json.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // lib/ logic only for now; use jsdom per-file once component tests arrive.
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    // Placeholders so modules that import @/config/env load under test.
    env: {
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      NEXT_PUBLIC_WHATSAPP_NUMBER: "910000000000",
    },
  },
});
