import { Select } from "@/components/ui/select";
import type { ProductSort } from "@/lib/cms";

/** Every sort, in menu order. Typed by ProductSort, so none can be missed. */
export const SORT_LABELS: Record<ProductSort, string> = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

const OPTIONS = Object.entries(SORT_LABELS).map(([value, label]) => ({
  // Safe: SORT_LABELS' keys are exactly the ProductSorts.
  value: value as ProductSort,
  label,
}));

/** Choose a sort. Controlled; SortableProducts owns the state. */
export function SortSelect({
  value,
  onChange,
  className,
}: {
  value: ProductSort;
  onChange: (sort: ProductSort) => void;
  className?: string;
}) {
  return (
    <Select
      label="Sort by"
      options={OPTIONS}
      value={value}
      onChange={onChange}
      align="end"
      className={className}
    />
  );
}
