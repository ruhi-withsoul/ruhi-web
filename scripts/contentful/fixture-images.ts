/**
 * pnpm fixtures:images
 *
 * Writes the seed's placeholder images to public/fixture-images/, where the
 * fixture CMS (CMS_SOURCE=fixtures, see seed/cda.ts) points its assets, so
 * end-to-end tests and Lighthouse load real images without Contentful.
 * The folder is gitignored: production builds never contain it.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { FIXTURE_IMAGE_DIR, fixtureImagePath } from "./seed/cda.ts";
import { seedContent } from "./seed/content.ts";
import { loadFont, placeholderImage } from "./seed/placeholder.ts";

const PUBLIC_DIR = new URL("../../public/", import.meta.url);

async function main() {
  const font = await loadFont();
  const { assets } = seedContent("910000000000");
  await mkdir(new URL(`.${FIXTURE_IMAGE_DIR}/`, PUBLIC_DIR), {
    recursive: true,
  });
  for (const asset of assets) {
    const png = await placeholderImage(
      asset.label,
      asset.width,
      asset.height,
      font,
    );
    await writeFile(new URL(`.${fixtureImagePath(asset.id)}`, PUBLIC_DIR), png);
  }
  console.log(
    `Wrote ${assets.length} placeholder images to public${FIXTURE_IMAGE_DIR}/`,
  );
}

main().catch((error: unknown) => {
  console.error(
    `Fixture images failed: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
});
