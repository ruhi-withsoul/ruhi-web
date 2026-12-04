import { listingPages } from "@/lib/listing-pages";
import {
  SHARE_IMAGE_SIZE,
  SHARE_IMAGE_TYPE,
  listingShareImage,
  renderShareImage,
} from "@/lib/share-image";

export const alt = `Ruhi: ${listingPages.collections.heading}`;
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;

/** Its heading and plant, as on the page. */
export default async function Image() {
  return renderShareImage(listingShareImage(listingPages.collections));
}
