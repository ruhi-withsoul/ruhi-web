import { mkdir, readFile, writeFile } from "node:fs/promises";
import opentype, { type Font, type PathCommand } from "opentype.js";
import sharp from "sharp";
import { brandColors } from "../../../src/config/brand-assets.ts";
import { LOTUS } from "../../../src/components/brand/lotus-art.ts";

/**
 * Placeholder product photos: blush ground, the brand lotus in gold, the
 * name in Cormorant Garamond and a clear "PLACEHOLDER" label. Obviously
 * not real photos, so nobody mistakes them for finished content.
 *
 * Text is drawn as SVG paths from the font file (opentype.js), not through
 * the system's font stack: identical on every machine, no font install.
 */

const CACHE_DIR = new URL("../.cache/", import.meta.url);
const FONT_FILE = new URL("cormorant-garamond-500.ttf", CACHE_DIR);
const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500";

/** Load Cormorant Garamond 500, downloading it once into scripts/contentful/.cache. */
export async function loadFont(): Promise<Font> {
  let file: Buffer;
  try {
    file = await readFile(FONT_FILE);
  } catch {
    // Without a browser user agent, Google Fonts serves TrueType.
    const css = await (await fetch(FONT_CSS)).text();
    const url = /src: url\((https:[^)]+\.ttf)\)/.exec(css)?.[1];
    if (!url)
      throw new Error(
        "Could not find the Cormorant Garamond TTF on Google Fonts.",
      );
    file = Buffer.from(await (await fetch(url)).arrayBuffer());
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(FONT_FILE, file);
  }
  return opentype.parse(
    file.buffer.slice(
      file.byteOffset,
      file.byteOffset + file.byteLength,
    ) as ArrayBuffer,
  );
}

function lotusMarkup(
  width: number,
  lotusWidth: number,
  centreY: number,
): string {
  const [minX, minY, vbW, vbH] = LOTUS.viewBox;
  const scale = lotusWidth / vbW;
  const x = (width - lotusWidth) / 2 - minX * scale;
  const y = centreY - (vbH * scale) / 2 - minY * scale;
  const { x: mx, y: my, width: mw, height: mh } = LOTUS.maskBox;
  const cut = `fill="black" stroke="black" stroke-width="${LOTUS.gapWidth}" stroke-linejoin="round"`;
  const box = `maskUnits="userSpaceOnUse" x="${mx}" y="${my}" width="${mw}" height="${mh}"`;
  const white = `<rect x="${mx}" y="${my}" width="${mw}" height="${mh}" fill="white"/>`;
  return `<defs>
    <mask id="a" ${box}>${white}<path d="${LOTUS.innerPetal}" ${cut}/><path d="${LOTUS.innerPetal}" transform="${LOTUS.mirror}" ${cut}/><path d="${LOTUS.centrePetal}" ${cut}/></mask>
    <mask id="b" ${box}>${white}<path d="${LOTUS.centrePetal}" ${cut}/></mask>
  </defs>
  <g transform="translate(${x} ${y}) scale(${scale})" fill="${brandColors.gold}">
    <g mask="url(#a)"><path d="${LOTUS.sidePetal}"/><path d="${LOTUS.sidePetal}" transform="${LOTUS.mirror}"/></g>
    <g mask="url(#b)"><path d="${LOTUS.innerPetal}"/><path d="${LOTUS.innerPetal}" transform="${LOTUS.mirror}"/></g>
    <path d="${LOTUS.centrePetal}"/><path d="${LOTUS.bud}"/>
    <path d="${LOTUS.crown}" fill="none" stroke="${brandColors.gold}" stroke-width="${LOTUS.crownWidth}" stroke-linecap="round"/>
  </g>`;
}

/**
 * SVG path data from glyph commands. We don't use opentype's toPathData:
 * in 2.0 its number rounding emits "NaN" for some values, and librsvg
 * stops drawing a path at the first bad number.
 */
function svgPathData(commands: PathCommand[]): string {
  const n = (value: number) => Number(value.toFixed(2));
  return commands
    .map((c) => {
      switch (c.type) {
        case "M":
        case "L":
          return `${c.type}${n(c.x)} ${n(c.y)}`;
        case "Q":
          return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
        case "C":
          return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
        case "Z":
          return "Z";
      }
    })
    .join("");
}

type TextLine = { text: string; size: number; letterSpacing?: number };

/** Break a label into lines that fit `maxWidth`, word by word. */
function wrap(
  font: Font,
  text: string,
  size: number,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines.at(-1);
    if (last && font.getAdvanceWidth(`${last} ${word}`, size) <= maxWidth) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/** One centred line of text as an SVG path, its baseline at `y`. */
function textPath(
  font: Font,
  line: TextLine,
  width: number,
  y: number,
  fill: string,
): string {
  const options = { letterSpacing: line.letterSpacing ?? 0 };
  const advance = font.getAdvanceWidth(line.text, line.size, options);
  const x = (width - advance) / 2;
  return `<path fill="${fill}" d="${svgPathData(font.getPath(line.text, x, y, line.size, options).commands)}"/>`;
}

/** A PNG placeholder of the given size, labelled with `label`. */
export async function placeholderImage(
  label: string,
  width: number,
  height: number,
  font: Font,
): Promise<Buffer> {
  const unit = Math.min(width, height);
  const lotusWidth = Math.round(unit * 0.32);
  const lotusCentre = Math.round(height * 0.4);
  const nameSize = Math.round(unit * 0.075);
  const tagSize = Math.round(unit * 0.03);

  const lines = wrap(font, label, nameSize, width * 0.8);
  const lineHeight = nameSize * 1.15;
  const firstBaseline =
    lotusCentre + lotusWidth * 0.45 + unit * 0.05 + nameSize;
  const name = lines
    .map((text, i) =>
      textPath(
        font,
        { text, size: nameSize },
        width,
        firstBaseline + i * lineHeight,
        brandColors.maroon,
      ),
    )
    .join("");
  const tag = textPath(
    font,
    { text: "PLACEHOLDER", size: tagSize, letterSpacing: 0.2 },
    width,
    height - unit * 0.08,
    brandColors.plum,
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="${brandColors.blush}"/>
  ${lotusMarkup(width, lotusWidth, lotusCentre)}
  ${name}${tag}
</svg>`;
  return sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
}
