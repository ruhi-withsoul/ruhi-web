import {
  getAllCollectionSlugs,
  getCollectionBySlug,
  getCollections,
} from "@/lib/cms";
import {
  SHARE_IMAGE_SIZE,
  SHARE_IMAGE_TYPE,
  collectionShareImage,
  renderShareImage,
  siteShareImage,
} from "@/lib/share-image";

export const alt = "A Ruhi collection: its flowers and its name";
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
  const { slug } = await params;
  const [collection, collections] = await Promise.all([
    getCollectionBySlug(slug),
    getCollections(),
  ]);
  return renderShareImage(
    collection
      ? collectionShareImage(
          collection,
          Math.max(
            0,
            collections.findIndex((c) => c.slug === slug),
          ),
        )
      : await siteShareImage(),
  );
}
