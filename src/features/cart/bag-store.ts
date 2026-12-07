import { z } from "zod";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { createStore } from "zustand/vanilla";
import {
  type ChosenFilling,
  fillingCount,
  fillingsKey,
  MAX_FILLINGS,
  mergeFillings,
} from "@/lib/fillings";
import { clampQuantity, MAX_QUANTITY } from "@/lib/quantity";

/*
 * The bag: which products, which option, which fillings, how many.
 * Nothing else. Names,
 * images and above all prices are looked up fresh on the server
 * (features/checkout/server.ts) every time the bag is shown, so a price
 * kept in someone's browser can never reach an order.
 */

export type BagLine = {
  productId: string;
  variantId?: string;
  /**
   * A fill-your-own pouch or box: what the customer chose to put in one.
   * Never empty; left out for everything else.
   */
  fillings?: ChosenFilling[];
  qty: number;
  /** ISO 8601, when first added. Kept when more of the same is added. */
  addedAt: string;
};

/**
 * A line's identity: the same product with a different option, or
 * different fillings, is a new line.
 */
type LineRef = Pick<BagLine, "productId" | "variantId" | "fillings">;

type AddInput = LineRef & {
  qty: number;
  /** The product's minimum order; the merged quantity never goes below it. */
  minOrderQty?: number;
};

export type BagState = {
  lines: BagLine[];
  /** Add a line, or add to the quantity of the same product and option. */
  add(input: AddInput): void;
  /** Set a quantity, kept within [minOrderQty, 999]. Unknown lines are ignored. */
  setQty(key: string, qty: number, minOrderQty?: number): void;
  remove(key: string): void;
  clear(): void;
};

/** localStorage key. */
export const BAG_STORAGE_KEY = "ruhi-bag";

/**
 * Bump when the persisted shape changes, and teach `migrateBag` to read
 * the old one. v1 is the first shape that shipped; v2 added fillings (a
 * v1 bag is a v2 bag without them). The bump matters for rollbacks: a v1
 * deploy starts a v2 bag empty instead of dropping its fillings.
 */
export const BAG_VERSION = 2;

/** Most distinct lines a bag holds; the WhatsApp message has to fit them all. */
export const MAX_LINES = 20;

/** Lines without fillings keep the key they had before fillings existed. */
export const lineKey = ({ productId, variantId, fillings }: LineRef): string =>
  `${productId}:${variantId ?? ""}${fillings?.length ? `:${fillingsKey(fillings)}` : ""}`;

const storedLineSchema = z.object({
  productId: z.string().min(1).max(64),
  variantId: z.string().min(1).max(64).optional(),
  fillings: z
    .array(z.object({ id: z.string().min(1).max(64), qty: z.number().int() }))
    .max(MAX_FILLINGS)
    .optional(),
  qty: z.number(),
  addedAt: z.string(),
});

/**
 * Fillings in one shape, or undefined when there are none. Null when there
 * are more than any pouch holds: that line can't be right, so it goes.
 */
function cleanFillings(
  fillings: readonly ChosenFilling[] | undefined,
): ChosenFilling[] | undefined | null {
  const merged = mergeFillings(fillings ?? []);
  if (merged.length === 0) return undefined;
  return fillingCount(merged) > MAX_FILLINGS ? null : merged;
}

/** Keep the lines that make sense, merged by key and within limits. */
function sanitise(lines: readonly unknown[]): BagLine[] {
  const byKey = new Map<string, BagLine>();
  for (const raw of lines) {
    const parsed = storedLineSchema.safeParse(raw);
    if (!parsed.success) continue;
    const { productId, variantId, qty, addedAt } = parsed.data;
    const fillings = cleanFillings(parsed.data.fillings);
    if (fillings === null) continue;
    const key = lineKey({ productId, variantId, fillings });
    const previous = byKey.get(key);
    byKey.set(key, {
      productId,
      ...(variantId && { variantId }),
      ...(fillings && { fillings }),
      qty: clampQuantity((previous?.qty ?? 0) + qty, 1),
      addedAt: previous?.addedAt ?? addedAt,
    });
  }
  return [...byKey.values()].slice(0, MAX_LINES);
}

/**
 * Read whatever is in localStorage into the current shape. Anything
 * unreadable is dropped rather than thrown: a broken bag must never break
 * the page. A version from the future (a rolled-back deploy) is unknown
 * ground, so it starts empty.
 */
export function migrateBag(
  persisted: unknown,
  version: number,
): Pick<BagState, "lines"> {
  if (version > BAG_VERSION) return { lines: [] };
  const lines =
    typeof persisted === "object" &&
    persisted !== null &&
    "lines" in persisted &&
    Array.isArray(persisted.lines)
      ? persisted.lines
      : [];
  return { lines: sanitise(lines) };
}

type BagStoreOptions = {
  /** Defaults to localStorage. Tests pass an in-memory one. */
  storage?: StateStorage;
  now?: () => Date;
};

/** A bag store. The app uses the one in `bag.ts`; tests make their own. */
export function createBagStore({
  storage,
  now = () => new Date(),
}: BagStoreOptions = {}) {
  return createStore<BagState>()(
    persist(
      (set) => ({
        lines: [],

        add({ productId, variantId, fillings: chosen, qty, minOrderQty = 1 }) {
          const fillings = cleanFillings(chosen);
          if (fillings === null) return;
          const key = lineKey({ productId, variantId, fillings });
          set(({ lines }) => {
            const existing = lines.find((line) => lineKey(line) === key);
            if (existing) {
              return {
                lines: lines.map((line) =>
                  line === existing
                    ? {
                        ...line,
                        qty: clampQuantity(line.qty + qty, minOrderQty),
                      }
                    : line,
                ),
              };
            }
            if (lines.length >= MAX_LINES) return {};
            return {
              lines: [
                ...lines,
                {
                  productId,
                  ...(variantId && { variantId }),
                  ...(fillings && { fillings }),
                  qty: clampQuantity(qty, minOrderQty),
                  addedAt: now().toISOString(),
                },
              ],
            };
          });
        },

        setQty(key, qty, minOrderQty = 1) {
          set(({ lines }) => ({
            lines: lines.map((line) =>
              lineKey(line) === key
                ? {
                    ...line,
                    qty: clampQuantity(qty, minOrderQty, MAX_QUANTITY),
                  }
                : line,
            ),
          }));
        },

        remove(key) {
          set(({ lines }) => ({
            lines: lines.filter((line) => lineKey(line) !== key),
          }));
        },

        clear() {
          set({ lines: [] });
        },
      }),
      {
        name: BAG_STORAGE_KEY,
        version: BAG_VERSION,
        storage: createJSONStorage(() => storage ?? localStorage),
        partialize: ({ lines }) => ({ lines }),
        migrate: migrateBag,
        // Every stored bag goes through sanitise, migrated or not.
        merge: (persisted, current) => ({
          ...current,
          ...migrateBag(persisted, BAG_VERSION),
        }),
        // Read storage after mount (see useBagHydrated), never during the
        // server render or the first client render: no hydration mismatch.
        skipHydration: true,
      },
    ),
  );
}

/** Distinct lines, not units: 50 favour boxes are one thing in the bag. */
export const selectCount = (state: Pick<BagState, "lines">): number =>
  state.lines.length;

export const selectLines = (state: Pick<BagState, "lines">): BagLine[] =>
  state.lines;
