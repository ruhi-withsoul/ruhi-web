import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetails } from "@/components/product/product-details";
import { ProductGallery } from "@/components/product/product-gallery";
import {
  ProductPurchase,
  type PurchasableProduct,
} from "@/components/product/product-purchase";
import {
  productGridClassName,
  productPhotoColumnClassName,
  productSectionClassName,
} from "@/components/product/product-layout";
import { ProductPurchaseFromUrl } from "@/components/product/product-purchase-from-url";
import { EnquiryNudge } from "@/features/enquiry/enquiry-nudge";
import { isMadeInQuantity } from "@/lib/enquiry-options";
import { ProductSkeleton } from "@/components/product/product-skeleton";
import { GoldRule } from "@/components/brand/gold-rule";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { ProductListing } from "@/components/shop/product-listing";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import {
  getAllProductSlugs,
  getCategoryTrail,
  getProductBySlug,
  getRelatedProducts,
  type Product,
} from "@/lib/cms";
import { shopCrumbs } from "@/lib/breadcrumbs";
import { entityMetadata, productJsonLd } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { getSite } from "@/lib/site";
import { PLACEHOLDER_SLUG, atLeastOne } from "@/lib/static-params";

/**
 * Unlisted slugs (new in the CMS since the build) wait for the full render
 * instead of getting the App Shell first, so notFound() sends a real 404.
 * Every read here is 'use cache', so the page stays static.
 */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return atLeastOne(
    slugs.map((slug) => ({ slug })),
    { slug: PLACEHOLDER_SLUG },
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const [product, site] = await Promise.all([
    getProductBySlug((await params).slug),
    getSite(),
  ]);
  if (!product) return {};
  return entityMetadata(
    {
      name: product.name,
      description: product.shortDescription,
      image: product.images[0],
      seo: product.seo,
      path: routes.product(product.slug),
      shareImage: routes.productShareImage(product.slug),
    },
    site.defaultSeo,
  );
}

/** Only what the client-side order panel needs. */
function purchasable(product: Product): PurchasableProduct {
  const {
    id,
    name,
    slug,
    price,
    compareAtPrice,
    priceOnRequest,
    variants,
    fillings,
    minOrderQty,
    availability,
  } = product;
  return {
    id,
    name,
    slug,
    price,
    compareAtPrice,
    priceOnRequest,
    variants,
    fillings,
    minOrderQty,
    availability,
  };
}

/**
 * Phones, top to bottom: gallery, name, price, short line, options,
 * quantity, order button, details. From lg the gallery sits left (sticky)
 * and everything else on the right. Static: the option in ?variant= is
 * read in the browser (ProductPurchaseFromUrl).
 *
 * The slug is read inside <Suspense>: the App Shell (one per route, shared
 * by every product link) can't know which product, so a click shows the
 * skeleton at once instead of waiting for the server.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({
  params,
}: {
  params: PageProps<"/products/[slug]">["params"];
}) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const [trail, related, site] = await Promise.all([
    getCategoryTrail(product.category.path),
    getRelatedProducts(product),
    getSite(),
  ]);
  const path = routes.product(product.slug);
  const order = {
    product: purchasable(product),
    whatsappNumber: site.whatsappNumber,
    children: product.shortDescription && <p>{product.shortDescription}</p>,
  };

  return (
    <>
      <JsonLd data={productJsonLd(product, path)} />
      <Section tone="cream" className={productSectionClassName}>
        <Container>
          <Breadcrumbs
            crumbs={shopCrumbs(trail ?? [], { name: product.name, href: path })}
          />
          <div className={productGridClassName}>
            <div className={productPhotoColumnClassName}>
              <ProductGallery
                images={product.images}
                name={product.name}
                soldOut={product.availability === "soldOut"}
              />
            </div>
            <div className="max-w-2xl space-y-6">
              <Heading as="h1" size="h2">
                {product.name}
              </Heading>
              <Suspense
                fallback={<ProductPurchase {...order} variantParam={null} />}
              >
                <ProductPurchaseFromUrl {...order} />
              </Suspense>
              {isMadeInQuantity(product) && (
                <EnquiryNudge place="product">
                  Planning a wedding or a big day? Tell us how many and when,
                  and we will suggest fillings and wrapping, with a quote for
                  the lot.
                </EnquiryNudge>
              )}
              <ProductDetails
                product={product}
                deliveryNote={site.deliveryNote}
                fssaiNumber={site.business.fssaiNumber}
                className="mt-10"
              />
            </div>
          </div>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section tone="cream" aria-labelledby="related-heading" space="end">
          {/* Cream, not blush: the cards' image frames are blush. */}
          <Container>
            <GoldRule variant="sparkle" className="mb-12" />
            <Heading as="h2" id="related-heading">
              You may also like
            </Heading>
            <ProductListing
              products={related}
              whatsappNumber={site.whatsappNumber}
              headingLevel="h3"
              className="mt-10"
            />
          </Container>
        </Section>
      )}
    </>
  );
}
