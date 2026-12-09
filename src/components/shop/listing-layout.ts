/**
 * The listing header's layout, shared with its skeleton so nothing shifts
 * when the page arrives. The plant's box sets the band's height from sm,
 * and adds its own under the text on phones.
 */
export const listingHeaderClassName = {
  grid: "grid sm:grid-cols-[minmax(0,1fr)_40%] sm:gap-8",
  text: "py-6 sm:self-center sm:pb-12 lg:pb-20 short:sm:pb-6",
  eyebrow: "mb-3",
  heading: "max-sm:text-h1",
  description: "mt-4 max-w-prose lg:mt-6",
  plant: "h-40 sm:h-72 sm:self-end lg:h-96 short:h-52",
} as const;
