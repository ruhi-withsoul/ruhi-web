/**
 * /account's layout, shared with its skeleton so nothing shifts when the
 * account arrives. Phones: one column, details then orders. From lg: the
 * details in a narrow column that stays in view, the orders (the part that
 * grows) beside them, two cards to a row on wide screens.
 */
export const accountClassName = {
  page: "space-y-12 lg:space-y-16",
  columns:
    "grid gap-16 lg:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)] lg:items-start lg:gap-12 xl:gap-20",
  details:
    "space-y-6 lg:sticky lg:top-[calc(var(--header-height)+2rem)] short:static",
  orders: "min-w-0 space-y-6",
  orderList: "grid items-start gap-4 2xl:grid-cols-2",
} as const;
