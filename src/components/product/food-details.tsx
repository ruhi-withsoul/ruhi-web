import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import type { FoodDetails as FoodDetailsData } from "@/lib/cms";
import { fssaiLabel } from "@/lib/format";
import { cn } from "@/lib/utils/cn";
import { VegMark } from "./veg-mark";
import { headingClassName } from "@/components/ui/heading";

type FoodDetailsProps = {
  food: FoodDetailsData;
  countryOfOrigin: string;
  /** From Site settings; left out until it is filled in. */
  fssaiNumber: string | null;
  className?: string;
};

/**
 * What a food label says, in a disclosure below the product details:
 * ingredients, allergens, the veg mark, best before, origin and the FSSAI
 * number. Closed by default; a native <details>, so it works without JS.
 */
export function FoodDetails({
  food,
  countryOfOrigin,
  fssaiNumber,
  className,
}: FoodDetailsProps) {
  const rows: [string, ReactNode][] = [];
  if (food.vegMark)
    rows.push(["Veg or non-veg", <VegMark key="m" mark={food.vegMark} />]);
  if (food.ingredients) rows.push(["Ingredients", food.ingredients]);
  if (food.allergens) rows.push(["Allergens", food.allergens]);
  if (food.bestBefore) rows.push(["Best before", food.bestBefore]);
  rows.push(["Country of origin", countryOfOrigin]);

  return (
    <details
      className={cn("group border-y border-(--rule)", className)}
      data-testid="food-details"
    >
      <summary
        className={headingClassName(
          "h4",
          "flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden",
        )}
      >
        Food details
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 transition-transform duration-200 ease-out group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <dl className="space-y-4 pb-6">
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt className="font-body text-label font-semibold tracking-label uppercase">
              {term}
            </dt>
            <dd className="mt-1">{value}</dd>
          </div>
        ))}
      </dl>
      {fssaiNumber && (
        <p className="pb-6 text-small">{fssaiLabel(fssaiNumber)}</p>
      )}
    </details>
  );
}
