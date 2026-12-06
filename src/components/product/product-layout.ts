/**
 * The product page's two columns, shared with its skeleton so nothing
 * shifts when the product arrives. The photo column is capped so photo
 * and thumbnails fit the screen.
 */
export const productGridClassName =
  "mt-4 grid items-start gap-8 md:grid-cols-[clamp(15rem,(100svh-18rem)*0.8,50%-1.25rem)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[clamp(20rem,(100svh-18rem)*0.8,50%-2rem)_minmax(0,1fr)] lg:gap-16";

/** The photo column: sticky beside the details from md, unless the screen is short. */
export const productPhotoColumnClassName = "md:sticky md:top-28 short:static";

/** The section around the product, as the page and its skeleton use it. */
export const productSectionClassName = "pt-4 pb-16 sm:pb-24";
