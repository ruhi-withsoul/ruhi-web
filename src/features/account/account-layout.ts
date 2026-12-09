/**
 * The account page's layout, shared with AccountSkeleton so nothing shifts
 * when the account arrives. Stacked on phones; from lg, orders take the
 * room on the left and the saved details sit in a card on the right.
 */
export const accountLayoutClassName = {
  page: "space-y-12 lg:space-y-16",
  header:
    "flex flex-col gap-6 border-b border-(--rule) pb-8 lg:flex-row lg:items-end lg:justify-between",
  intro: "space-y-3",
  actions: "flex flex-wrap gap-3",
  columns:
    "grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16",
  orders: "min-w-0 space-y-6",
  ordersHeading:
    "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1",
  details: "space-y-6 lg:sticky lg:top-24",
  detailsIntro: "space-y-2",
  /** Town beside pincode from sm, in SavedDetailsForm. */
  detailsRow: "grid gap-6 sm:grid-cols-[minmax(0,1fr)_9rem] sm:gap-4",
  /** Order cards, two to a row on wide screens. */
  orderGrid: "grid gap-4 xl:grid-cols-2",
} as const;
