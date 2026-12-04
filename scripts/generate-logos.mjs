// Draws every Ruhi logo file from the brand fonts: public/brand/logos/*.svg,
// src/app/icon.svg and src/app/apple-icon.png. The idea: plain Playfair
// letters, with a gold lotus petal as the dot of the "i" (and, in the
// monogram, inside the bowl of the R). To change the logo, edit this file,
// run it, then copy the sizes it prints into src/config/brand-assets.ts.
//
// Usage: node scripts/generate-logos.mjs
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";
import sharp from "sharp";

const root = new URL("..", import.meta.url).pathname;
// Hex lives here because this script can't import TS config.
const MAROON = "#722132";
const GOLD = "#CC9B60";
const CREAM = "#FEF7E7";

const SIZE = 400;
const PAD = 2;
const TRACKING = -4;

function font(file) {
  const b = readFileSync(`${root}assets/fonts/${file}`);
  return opentype.parse(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
  );
}
const playfair = font("playfair-display-700.ttf");
const cormorant = font("cormorant-garamond-500.ttf");

/** Letters on a baseline at y = 0: one path, plus each glyph's bounds. */
function setType(f, text, size, tracking) {
  let x = 0;
  let d = "";
  const boxes = [];
  for (const char of text) {
    const glyph = f.charToGlyph(char);
    const path = glyph.getPath(x, 0, size);
    d += path.toPathData(2);
    boxes.push(path.getBoundingBox());
    x += (glyph.advanceWidth / f.unitsPerEm) * size + tracking;
  }
  return { d, boxes };
}

const r1 = (n) => Math.round(n * 10) / 10;

/** A lotus petal, w × h, standing on (cx, base). */
function petal(cx, base, w, h) {
  const side = (sign) => [r1(cx + sign * w * 0.68), r1(cx + sign * w * 0.58)];
  const [l1, l2] = side(-1);
  const [rt1, rt2] = side(1);
  const low = r1(base - h * 0.28);
  const high = r1(base - h * 0.68);
  const tip = r1(base - h);
  return (
    `<path fill="${GOLD}" d="M${cx} ${base}` +
    `C${l1} ${low} ${l2} ${high} ${cx} ${tip}` +
    `C${rt2} ${high} ${rt1} ${low} ${cx} ${base}Z"/>`
  );
}

function svg([x1, y1, x2, y2], body) {
  const w = r1(x2 - x1);
  const h = r1(y2 - y1);
  const size = `width="${Math.round(w)}" height="${Math.round(h)}"`;
  const text = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r1(x1)} ${r1(y1)} ${w} ${h}" ${size}>${body}</svg>\n`;
  return { w, h, text };
}

const word = setType(playfair, "Ruhı", SIZE, TRACKING);
const [R, u, h, i] = word.boxes;
const DOT_HEIGHT = 104;
const dotBase = r1(i.y1 - 22);
const dot = petal(r1((i.x1 + i.x2) / 2 - 3), dotBase, 52, DOT_HEIGHT);
const wordBox = [
  R.x1 - PAD,
  Math.min(h.y1, dotBase - DOT_HEIGHT) - PAD,
  i.x2 + PAD,
  u.y2 + PAD,
];

const tagline = setType(cormorant, "Crafted with Soul", 78, 9);
const TAGLINE_Y = 132;
const taglineX = r1(
  (wordBox[0] + wordBox[2]) / 2 -
    (tagline.boxes[0].x1 + tagline.boxes.at(-1).x2) / 2,
);

const mono = setType(playfair, "R", SIZE, 0);
const M = mono.boxes[0];
// The middle of the R's bowl, found by eye on the glyph.
const bowl = petal(r1(M.x1 + 126), -157, 40, 100);
const monoBody = (ink) => `<path fill="${ink}" d="${mono.d}"/>${bowl}`;
const monoBox = [M.x1 - PAD, M.y1 - PAD, M.x2 + PAD, M.y2 + PAD];

const BADGE_SCALE = 0.66;

/** The monogram centred in a 400 × 400 disc. */
function badge(ground, ink, ring = true) {
  const cx = r1(200 - ((M.x1 + M.x2) / 2) * BADGE_SCALE);
  const cy = r1(200 - ((M.y1 + M.y2) / 2) * BADGE_SCALE);
  const hairline = ring
    ? `<circle cx="200" cy="200" r="182" fill="none" stroke="${GOLD}" stroke-width="2.5"/>`
    : "";
  return svg(
    [0, 0, 400, 400],
    `<circle cx="200" cy="200" r="198" fill="${ground}"/>${hairline}` +
      `<g transform="translate(${cx} ${cy}) scale(${BADGE_SCALE})">${monoBody(ink)}</g>`,
  );
}

const files = {};
for (const [tone, ink] of [
  ["maroon", MAROON],
  ["cream", CREAM],
]) {
  const letters = `<path fill="${ink}" d="${word.d}"/>${dot}`;
  files[`ruhi-word-${tone}`] = svg(wordBox, letters);
  files[`ruhi-full-${tone}`] = svg(
    [wordBox[0], wordBox[1], wordBox[2], TAGLINE_Y + 24],
    `${letters}<path transform="translate(${taglineX} ${TAGLINE_Y})" fill="${ink}" d="${tagline.d}"/>`,
  );
  files[`ruhi-mono-${tone}`] = svg(monoBox, monoBody(ink));
}
files["ruhi-mark-badge"] = badge(MAROON, CREAM);
files["ruhi-mark-badge-light"] = badge(CREAM, MAROON);

for (const [name, file] of Object.entries(files)) {
  writeFileSync(`${root}public/brand/logos/${name}.svg`, file.text);
  console.log(name, file.w, file.h);
}
// Clear space: half the height of the "u".
const halfU = (u.y2 - u.y1) / 2;
console.log("clear space", r1(halfU), "badge", r1(halfU * BADGE_SCALE));

const icon = badge(MAROON, CREAM, false);
writeFileSync(`${root}src/app/icon.svg`, icon.text);
// iOS rounds the corners itself, so the ground is a full square.
const apple = icon.text.replace(
  /<circle[^>]*\/>/,
  `<rect width="400" height="400" fill="${MAROON}"/>`,
);
await sharp(Buffer.from(apple), { density: 144 })
  .resize(180, 180)
  .png({ compressionLevel: 9 })
  .toFile(`${root}src/app/apple-icon.png`);
