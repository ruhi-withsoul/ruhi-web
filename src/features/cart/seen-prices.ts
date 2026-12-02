/*
 * The unit price each bag line had when the customer last saw it, so the
 * bag can say "Price updated". Kept apart from the bag on purpose: it is
 * a display note only. The server never reads it to price anything (it
 * is echoed back as `seenPrice` and compared, nothing more).
 */

const KEY = "ruhi-bag-seen";

type Seen = Record<string, number | null>;

function read(): Seen {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (typeof value !== "object" || value === null) return {};
    return Object.fromEntries(
      Object.entries(value).filter(
        ([, price]) =>
          price === null || (Number.isInteger(price) && price >= 0),
      ),
    ) as Seen;
  } catch {
    return {};
  }
}

function write(seen: Seen): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(seen));
  } catch {
    // Private mode or full storage: the note is a nicety, skip it.
  }
}

/** What the customer last saw for each line key. */
export function readSeenPrices(): Seen {
  return read();
}

/**
 * Remember prices as seen, for these keys only; keys not in `keep` are
 * forgotten (lines no longer in the bag).
 */
export function rememberSeenPrices(
  prices: Readonly<Seen>,
  keep: readonly string[],
): void {
  const merged = { ...read(), ...prices };
  write(
    Object.fromEntries(
      keep.filter((k) => k in merged).map((k) => [k, merged[k] ?? null]),
    ),
  );
}

export function clearSeenPrices(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to do.
  }
}
