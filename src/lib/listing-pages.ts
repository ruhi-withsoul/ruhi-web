/**
 * The words and plant of the two listing pages that aren't in the CMS,
 * shared by each page and its share image so the two never drift apart.
 * `index` picks the plant and ground, as for categories and collections.
 */
export const listingPages = {
  shop: {
    title: "Shop",
    heading: "Everything we make",
    description: "Thoughtful things, made with care, for the people you love.",
    index: 0,
  },
  collections: {
    title: "Collections",
    heading: "For the moments that matter",
    description: "Gathered with care, for the moments that matter.",
    // The jasmine: the first two plants are on the collection tiles.
    index: 2,
  },
} as const;

export type ListingPage = (typeof listingPages)[keyof typeof listingPages];
