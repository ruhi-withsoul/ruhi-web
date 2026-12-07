"use client";

import Image from "next/image";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import type { Filling, FillingMenu } from "@/lib/cms";
import { type ChosenFilling, fillingCount } from "@/lib/fillings";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils/cn";
import { VegMark } from "./veg-mark";

type FillingPickerProps = {
  menu: FillingMenu;
  /** What is chosen so far, in the menu's order. */
  value: readonly ChosenFilling[];
  onChange: (next: ChosenFilling[]) => void;
};

/** "2 of 3 chosen", with how many are left once something is chosen. */
function countText(count: number, max: number): string {
  if (count === 0) return `Choose up to ${max}.`;
  if (count >= max) return `${count} of ${max} chosen. That fills it.`;
  return `${count} of ${max} chosen.`;
}

/**
 * The fillings of a fill-your-own pouch or box, each with a − n +
 * stepper. Choosing the same one twice counts twice; once it is full,
 * every + rests until something comes out. Sold-out fillings stay in the
 * list, greyed, with no stepper. Controlled.
 */
export function FillingPicker({ menu, value, onChange }: FillingPickerProps) {
  const count = fillingCount(value);
  const qtyOf = (id: string) => value.find((f) => f.id === id)?.qty ?? 0;

  function setQty(filling: Filling, qty: number) {
    // Rebuilt in the menu's order, so the bag and the message read the same.
    onChange(
      menu.options.flatMap(({ id }) => {
        const next = id === filling.id ? qty : qtyOf(id);
        return next > 0 ? [{ id, qty: next }] : [];
      }),
    );
  }

  return (
    <fieldset>
      <legend className={eyebrowClassName}>Fill it your way</legend>
      <p aria-live="polite" className="mt-1 text-small">
        {countText(count, menu.max)}
      </p>
      <ul className="mt-2 divide-y divide-(--rule) border-y border-(--rule)">
        {menu.options.map((filling) => {
          const qty = qtyOf(filling.id);
          return (
            <li
              key={filling.id}
              className="flex gap-3 py-3"
              data-filling={filling.id}
            >
              <div className="relative size-14 shrink-0 overflow-hidden rounded-brand bg-blush">
                {filling.image && (
                  <Image
                    src={filling.image.url}
                    alt={filling.image.alt}
                    fill
                    sizes="56px"
                    className={cn(
                      "object-cover",
                      filling.soldOut && "opacity-50 grayscale",
                    )}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <p className="font-semibold">{filling.name}</p>
                  <p className="text-small">
                    {filling.description && `${filling.description} · `}
                    {filling.price > 0
                      ? `+ ${formatPrice(filling.price)}`
                      : "No extra charge"}
                  </p>
                  {filling.vegMark && (
                    <VegMark mark={filling.vegMark} className="text-small" />
                  )}
                  {filling.allergens && (
                    <p className="text-small">{filling.allergens}</p>
                  )}
                </div>
                {filling.soldOut ? (
                  <p className="text-small font-semibold text-(--accent-text)">
                    Sold out for now.
                  </p>
                ) : (
                  <QuantityStepper
                    value={qty}
                    onChange={(next) => setQty(filling, next)}
                    min={0}
                    // Room for this one: what it has, plus what is left.
                    max={qty + Math.max(0, menu.max - count)}
                    label="How many"
                    labelHidden
                    itemName={filling.name}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
