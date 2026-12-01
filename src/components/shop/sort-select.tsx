"use client";

import { ChevronDown } from "lucide-react";
import { useId } from "react";
import type { ProductSort } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";

/** Every sort, in menu order. Typed by ProductSort, so none can be missed. */
export const SORT_LABELS: Record<ProductSort, string> = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

/** A native <select> of sorts. Controlled; SortableProducts owns the state. */
export function SortSelect({
  value,
  onChange,
  className,
}: {
  value: ProductSort;
  onChange: (sort: ProductSort) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <label
        htmlFor={id}
        className="font-body text-label font-semibold tracking-label text-(--accent-text) uppercase"
      >
        Sort by
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as ProductSort)}
          className="min-h-11 appearance-none rounded-brand border border-(--heading) bg-(--bg) py-1 pr-10 pl-4 font-body text-small font-semibold text-(--fg)"
        >
          {Object.entries(SORT_LABELS).map(([sort, label]) => (
            <option key={sort} value={sort}>
              {label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-(--heading)"
        />
      </div>
    </div>
  );
}
