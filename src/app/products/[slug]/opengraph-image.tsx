import { getAllProductSlugs, getProductBySlug } from "@/lib/cms";
import {
  SHARE_IMAGE_SIZE,
  SHARE_IMAGE_TYPE,
  productShareImage,
  renderShareImage,
  siteShareImage,
} from "@/lib/share-image";

export const alt = "A Ruhi product: its photo, name and price";
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;

/** Prerendered per slug, and refreshed with the CMS cache tags. */
export async function generateStaticParams() {
  return (await getAllProductSlugs()).map((slug) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const product = await getProductBySlug((await params).slug);
  return renderShareImage(
    product ? productShareImage(product) : await siteShareImage(),
  );
}
