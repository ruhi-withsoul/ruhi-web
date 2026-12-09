/**
 * The team page's layout, shared with TeamSkeleton so nothing shifts when
 * the team arrives. Stacked on phones; from lg, people on the left and
 * the invite and roles cards beside them.
 */
export const teamLayoutClassName = {
  page: "space-y-8 lining-nums",
  intro: "max-w-prose space-y-2",
  columns:
    "grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-12",
  people: "min-w-0 space-y-8",
  aside: "space-y-6 lg:sticky lg:top-6",
  card: "space-y-4",
  steps: "space-y-2 text-small",
  stepNumber:
    "flex size-6 shrink-0 items-center justify-center rounded-full border border-(--rule) text-small font-semibold text-(--heading)",
  count:
    "min-w-7 rounded-full bg-(--heading)/10 px-2 text-center font-body text-small leading-7 font-semibold tabular-nums",
  list: "divide-y divide-(--rule)/60 rounded-brand border border-(--rule)",
  row: "flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5",
  avatar:
    "flex size-11 shrink-0 items-center justify-center rounded-full font-display text-h4 font-bold",
  /** Remove / cancel: its own row on phones, at the end of the row above. */
  action: "w-full sm:w-auto",
} as const;
