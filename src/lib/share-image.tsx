import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { SHARE_IMAGE_SIZE, ShareCard } from "@/components/og/share-card";
import { logoAssets } from "@/config/brand-assets";
import { siteConfig } from "@/config/site";
import {
  getPage,
  jpegImageUrl,
  type Category,
  type Collection,
  type Image,
  type Product,
} from "@/lib/cms";
import type { ListingPage } from "@/lib/listing-pages";
import { priceText } from "@/lib/product-display";
import { HOME_SLUG } from "@/lib/routes";
import { getSite } from "@/lib/site";

/**
 * Share images (opengraph-image / twitter-image routes). Fonts and the
 * wordmark are read from files in the repo: no network at render. Only the
 * product photo is fetched, once per cache entry.
 */

export { SHARE_IMAGE_SIZE };
export const SHARE_IMAGE_TYPE = "image/png";

const root = process.cwd();
const fontFile = (name: string) => readFile(join(root, "assets/fonts", name));

// Read once per server process.
const assets = Promise.all([
  fontFile("playfair-display-700.ttf"),
  fontFile("cormorant-garamond-500.ttf"),
  readFile(join(root, "public", logoAssets.word.src.maroon)),
]);

/**
 * An illustration saved by scripts/generate-share-art.mjs: the home pouch,
 * or a plant on its ground by place (three plants, two grounds).
 */
export type ShareArt = "pouch" | { plant: number };

async function loadArt(art: ShareArt): Promise<string> {
  // Cached like the photo: an uncached file read at render makes the image
  // routes dynamic (drawn on every request instead of prerendered).
  "use cache";
  // The files only change with a deploy.
  cacheLife("max");
  const name = art === "pouch" ? art : `plant-${art.plant % 6}`;
  return dataUri(
    await readFile(join(root, "assets/illustrations", `${name}.svg`)),
    "image/svg+xml",
  );
}

const dataUri = (bytes: Buffer, type: string) =>
  `data:${type};base64,${bytes.toString("base64")}`;

/** The photo box is 400 px wide; a little more keeps it sharp. */
const PHOTO_WIDTH = 600;

/**
 * The photo as a data: URI, or null if it can't be loaded (the card is
 * then text only). Cached: one fetch per image until the CMS changes it.
 */
async function loadPhoto(image: Image): Promise<string | null> {
  "use cache";
  cacheLife("days");
  const url = jpegImageUrl(image, PHOTO_WIDTH);
  try {
    // Fixture images (CI and tests) are local files under public/.
    if (url.startsWith("/")) {
      const type = url.endsWith(".png") ? "image/png" : "image/jpeg";
      return dataUri(await readFile(join(root, "public", url)), type);
    }
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const type = response.headers.get("content-type") ?? "image/jpeg";
    return dataUri(Buffer.from(await response.arrayBuffer()), type);
  } catch (error) {
    console.warn(
      `[share-image] Photo ${image.url} could not be loaded (${String(error)}); using a text-only card.`,
    );
    return null;
  }
}

export type ShareImageInput = {
  title: string;
  line: string | null;
  image: Image | null;
  /** Shown instead of a photo. */
  art?: ShareArt;
};

/** Shorten a long line at a word, so it fits two or three lines. */
export function shortLine(text: string | null, max = 110): string | null {
  if (!text) return null;
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}

/** Render a share image as a PNG response. */
export async function renderShareImage({
  title,
  line,
  image,
  art,
}: ShareImageInput): Promise<ImageResponse> {
  const [[playfair, cormorant, wordmark], photo] = await Promise.all([
    assets,
    art ? loadArt(art) : image ? loadPhoto(image) : null,
  ]);
  return new ImageResponse(
    <ShareCard
      title={title}
      line={line}
      photo={photo}
      wordmark={dataUri(wordmark, "image/svg+xml")}
    />,
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        { name: "Playfair Display", data: playfair, weight: 700 },
        { name: "Cormorant Garamond", data: cormorant, weight: 500 },
      ],
    },
  );
}

// ---------------------------------------------------------------------------
// What each kind of page puts on its card.

/** The brand card: home, and anything without a card of its own. */
export async function siteShareImage(): Promise<ShareImageInput> {
  const [page, site] = await Promise.all([getPage(HOME_SLUG), getSite()]);
  const hero = page?.sections.find((s) => s.type === "hero");
  return {
    title: hero?.heading ?? site.tagline,
    line: hero ? site.tagline : shortLine(siteConfig.description),
    image: null,
    art: "pouch",
  };
}

export function productShareImage(product: Product): ShareImageInput {
  return {
    title: product.name,
    line: priceText(product),
    image: product.images[0],
  };
}

/** `index`: its place among the categories, as on its page. */
export function categoryShareImage(
  category: Category,
  index: number,
): ShareImageInput {
  return {
    title: category.name,
    line: shortLine(category.description),
    image: null,
    art: { plant: index },
  };
}

/** `index`: its place among the collections, as on its page. */
export function collectionShareImage(
  collection: Collection,
  index: number,
): ShareImageInput {
  return {
    title: collection.title,
    line: shortLine(collection.description),
    image: null,
    art: { plant: index },
  };
}

/** /shop or /collections: its heading, line and plant, as on the page. */
export function listingShareImage(page: ListingPage): ShareImageInput {
  return {
    title: page.heading,
    line: page.description,
    image: null,
    art: { plant: page.index },
  };
}
