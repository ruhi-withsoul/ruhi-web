import { z } from "zod";
import { readStored, removeStored, writeStored } from "@/lib/utils/storage";

/*
 * The unit price each bag line had when the customer last saw it, so the
 * bag can say "Price updated". Kept apart from the bag on purpose: it is
 * a display note only. The server never reads it to price anything (it
 * is echoed back as `seenPrice` and compared, nothing more).
 */

const KEY = "ruhi-bag-seen";

type Seen = Record<string, number | null>;

const price = z.number().int().nonnegative().nullable();

// Bad entries are dropped one by one; the rest are kept.
const seenSchema: z.ZodType<Seen> = z
  .record(z.string(), z.unknown())
  .transform((value) =>
    Object.fromEntries(
      Object.entries(value).flatMap(([key, entry]) => {
        const parsed = price.safeParse(entry);
        return parsed.success ? [[key, parsed.data]] : [];
      }),
    ),
  );

/** What the customer last saw for each line key. */
export function readSeenPrices(): Seen {
  return readStored("local", KEY, seenSchema, {});
}

/**
 * Remember prices as seen, for these keys only; keys not in `keep` are
 * forgotten (lines no longer in the bag).
 */
export function rememberSeenPrices(
  prices: Readonly<Seen>,
  keep: readonly string[],
): void {
  const merged = { ...readSeenPrices(), ...prices };
  writeStored(
    "local",
    KEY,
    Object.fromEntries(
      keep.filter((k) => k in merged).map((k) => [k, merged[k] ?? null]),
    ),
  );
}

export function clearSeenPrices(): void {
  removeStored("local", KEY);
}
