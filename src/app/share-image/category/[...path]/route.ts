import { categoryIndex } from "@/components/shop/category-options";
import {
  getAllCategoryPaths,
  getCategoryByPath,
  getCategoryTree,
} from "@/lib/cms";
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
  const { path } = await params;
  const [category, tree] = await Promise.all([
    getCategoryByPath(path),
    getCategoryTree(),
  ]);
  return renderShareImage(
    category
      ? categoryShareImage(category, categoryIndex(tree, path))
      : await siteShareImage(),
  );
}
