import { getAllCategoryPaths, getCategoryByPath } from "@/lib/cms";
import {
  categoryShareImage,
  renderShareImage,
  siteShareImage,
} from "@/lib/share-image";

/**
 * A category's share image, e.g. /share-image/category/gifting/gift-boxes.
 * (Categories use a catch-all route, which can't hold an opengraph-image
 * file.) The category page's metadata points here. Prerendered per path.
 */
export async function generateStaticParams() {
  return (await getAllCategoryPaths()).map((path) => ({ path }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/share-image/category/[...path]">,
) {
  const category = await getCategoryByPath((await params).path);
  return renderShareImage(
    category ? categoryShareImage(category) : await siteShareImage(),
  );
}
