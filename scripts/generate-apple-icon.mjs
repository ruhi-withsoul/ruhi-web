// One-off: build src/app/apple-icon.png (180×180) from the master monogram PNG.
// The monogram sits on a cream square with ~12% padding each side (iOS crops
// nothing, but rounds the corners, so the mark needs breathing room).
//
// Usage: node scripts/generate-apple-icon.mjs [path/to/ruhi-mono-maroon.png]
import { homedir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const SIZE = 180;
const PADDING = 22;
// Brand cream. Hex lives here because this script can't import TS config.
const CREAM = "#FEF7E7";

const source =
  process.argv[2] ??
  join(homedir(), "Documents/Ruhi/01-Logos/ruhi-mono-maroon.png");
const out = new URL("../src/app/apple-icon.png", import.meta.url).pathname;

const mark = await sharp(source)
  .resize(SIZE - PADDING * 2, SIZE - PADDING * 2, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .toBuffer();

await sharp({
  create: { width: SIZE, height: SIZE, channels: 3, background: CREAM },
})
  .composite([{ input: mark, gravity: "centre" }])
  .png({ compressionLevel: 9 })
  .toFile(out);

console.log(`Wrote ${out}`);
