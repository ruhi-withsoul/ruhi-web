import type { NextConfig } from "next";
import { securityHeaders } from "./src/config/security-headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Contentful's Images API resizes and converts; see the loader for why.
    loader: "custom",
    loaderFile: "./src/lib/cms/contentful/image-loader.ts",
  },
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders({
          dev: process.env.NODE_ENV === "development",
          // Vercel serves only HTTPS; a local `next start` and CI are http.
          https: process.env.VERCEL === "1",
          vercelPreview: process.env.VERCEL_ENV === "preview",
          supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        }),
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
