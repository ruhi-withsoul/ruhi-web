import {
  SHARE_IMAGE_SIZE,
  SHARE_IMAGE_TYPE,
  renderShareImage,
  siteShareImage,
} from "@/lib/share-image";

/** The brand card, for home and every page without a card of its own. */
export const alt = "Ruhi — Crafted with Soul";
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;

export default async function Image() {
  return renderShareImage(await siteShareImage());
}
