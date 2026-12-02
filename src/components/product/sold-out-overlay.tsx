/**
 * "Sold out" over a product photo: a cream veil and a label. Pair it with
 * SOLD_OUT_IMAGE on the photo. Lets presses and swipes through.
 */
export function SoldOutOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-brand bg-cream/40">
      <span className="rounded-full bg-plum px-4 py-1.5 font-body text-small font-semibold text-cream">
        Sold out
      </span>
    </div>
  );
}

/** Greys a sold-out product's photo. */
export const SOLD_OUT_IMAGE = "grayscale";
