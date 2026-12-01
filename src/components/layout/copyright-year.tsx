import { cacheLife } from "next/cache";

/**
 * The current year for the copyright line. Cached (prerendering can't read
 * the clock directly with cacheComponents) and refreshed daily, so it turns
 * over on 1 January without a deploy.
 */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
