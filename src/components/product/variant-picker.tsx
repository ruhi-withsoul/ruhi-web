import { pillClassName } from "@/components/ui/pill";
import type { ProductVariant } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";

type VariantPickerProps = {
  variants: readonly ProductVariant[];
  /** The chosen option's ID. */
  value: string;
  onChange: (variant: ProductVariant) => void;
  /** Unique per page: the radios' group name. */
  name: string;
};

/**
 * A product's options as a native radio group styled as pills: arrow keys
 * move between them, and the chosen one is filled. Controlled.
 */
export function VariantPicker({
  variants,
  value,
  onChange,
  name,
}: VariantPickerProps) {
  return (
    <fieldset>
      <legend className="font-body text-label font-semibold tracking-label text-(--accent-text) uppercase">
        Options
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {variants.map((variant) => {
          const checked = variant.id === value;
          return (
            <label key={variant.id} className="cursor-pointer">
              <input
                type="radio"
                name={name}
                value={variant.id}
                checked={checked}
                onChange={() => onChange(variant)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  pillClassName({ interactive: true, active: checked }),
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus)",
                )}
              >
                {variant.label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
