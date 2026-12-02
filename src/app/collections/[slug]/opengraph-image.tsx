import { getAllCollectionSlugs, getCollectionBySlug } from "@/lib/cms";
import {
  SHARE_IMAGE_SIZE,
  SHARE_IMAGE_TYPE,
  collectionShareImage,
  renderShareImage,
  siteShareImage,
} from "@/lib/share-image";

export const alt = "A Ruhi collection: a photo and its name";
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;

/** Prerendered per slug, and refreshed with the CMS cache tags. */
export async function generateStaticParams() {
  return (await getAllCollectionSlugs()).map((slug) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const collection = await getCollectionBySlug((await params).slug);
  return renderShareImage(
    collection ? collectionShareImage(collection) : await siteShareImage(),
  );
}
