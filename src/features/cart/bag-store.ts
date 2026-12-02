import { z } from "zod";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { createStore } from "zustand/vanilla";
import { clampQuantity, MAX_QUANTITY } from "@/lib/quantity";

/*
 * The bag: which products, which option, how many. Nothing else. Names,
 * images and above all prices are looked up fresh on the server
 * (features/checkout/server.ts) every time the bag is shown, so a price
 * kept in someone's browser can never reach an order.
 */

export type BagLine = {
  productId: string;
  variantId?: string;
  qty: number;
  /** ISO 8601, when first added. Kept when more of the same is added. */
  addedAt: string;
};

/** A line's identity: the same product with a different option is a new line. */
export type LineRef = Pick<BagLine, "productId" | "variantId">;

export type AddInput = LineRef & {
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
 * the old one. v1 is the first shape that shipped.
 */
export const BAG_VERSION = 1;

/** Most distinct lines a bag holds; the WhatsApp message has to fit them all. */
export const MAX_LINES = 20;

export const lineKey = ({ productId, variantId }: LineRef): string =>
  `${productId}:${variantId ?? ""}`;

const storedLineSchema = z.object({
  productId: z.string().min(1).max(64),
  variantId: z.string().min(1).max(64).optional(),
  qty: z.number(),
  addedAt: z.string(),
});

/** Keep the lines that make sense, merged by key and within limits. */
function sanitise(lines: readonly unknown[]): BagLine[] {
  const byKey = new Map<string, BagLine>();
  for (const raw of lines) {
    const parsed = storedLineSchema.safeParse(raw);
    if (!parsed.success) continue;
    const { productId, variantId, qty, addedAt } = parsed.data;
    const key = lineKey({ productId, variantId });
    const previous = byKey.get(key);
    byKey.set(key, {
      productId,
      ...(variantId && { variantId }),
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

        add({ productId, variantId, qty, minOrderQty = 1 }) {
          const key = lineKey({ productId, variantId });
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

export type BagStore = ReturnType<typeof createBagStore>;

/** Distinct lines, not units: 50 favour boxes are one thing in the bag. */
export const selectCount = (state: Pick<BagState, "lines">): number =>
  state.lines.length;

export const selectLines = (state: Pick<BagState, "lines">): BagLine[] =>
  state.lines;
