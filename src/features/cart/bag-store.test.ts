import { describe, expect, it } from "vitest";
import {
  BAG_STORAGE_KEY,
  BAG_VERSION,
  MAX_LINES,
  createBagStore,
  lineKey,
  migrateBag,
  selectCount,
  selectLines,
} from "./bag-store";
import type { StateStorage } from "zustand/middleware";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage: StateStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return { storage, data };
}

const NOW = new Date("2026-12-02T10:00:00.000Z");

function makeStore(initial?: Record<string, string>) {
  const { storage, data } = memoryStorage(initial);
  const store = createBagStore({ storage, now: () => NOW });
  return { store, data };
}

const box = { productId: "box" };
const pouch200 = { productId: "pouch", variantId: "200g" };

describe("add", () => {
  it("adds a line with the time it was added", () => {
    const { store } = makeStore();
    store.getState().add({ ...box, qty: 2 });
    expect(selectLines(store.getState())).toEqual([
      { productId: "box", qty: 2, addedAt: NOW.toISOString() },
    ]);
  });

  it("merges the same product and option, keeping the first addedAt", () => {
    const { store } = makeStore();
    store.getState().add({ ...pouch200, qty: 1 });
    store.getState().add({ ...pouch200, qty: 3 });
    expect(store.getState().lines).toEqual([
      { ...pouch200, qty: 4, addedAt: NOW.toISOString() },
    ]);
  });

  it("merges the same fillings in any order, and keeps other fillings apart", () => {
    const { store } = makeStore();
    const add = (fillings: { id: string; qty: number }[]) =>
      store.getState().add({ productId: "fyo", fillings, qty: 1 });
    add([
      { id: "dates", qty: 1 },
      { id: "cashew", qty: 2 },
    ]);
    add([
      { id: "cashew", qty: 1 },
      { id: "dates", qty: 1 },
      { id: "cashew", qty: 1 },
    ]);
    add([{ id: "cashew", qty: 3 }]);
    expect(store.getState().lines).toEqual([
      {
        productId: "fyo",
        fillings: [
          { id: "dates", qty: 1 },
          { id: "cashew", qty: 2 },
        ],
        qty: 2,
        addedAt: NOW.toISOString(),
      },
      {
        productId: "fyo",
        fillings: [{ id: "cashew", qty: 3 }],
        qty: 1,
        addedAt: NOW.toISOString(),
      },
    ]);
  });

  it("treats no fillings as an ordinary line, and refuses far too many", () => {
    const { store } = makeStore();
    store.getState().add({ productId: "box", fillings: [], qty: 1 });
    store
      .getState()
      .add({ productId: "fyo", fillings: [{ id: "a", qty: 31 }], qty: 1 });
    expect(store.getState().lines).toEqual([
      { productId: "box", qty: 1, addedAt: NOW.toISOString() },
    ]);
  });

  it("keeps different options of one product apart", () => {
    const { store } = makeStore();
    store.getState().add({ productId: "pouch", qty: 1 });
    store.getState().add({ ...pouch200, qty: 1 });
    expect(selectCount(store.getState())).toBe(2);
  });

  it("raises to the minimum order and caps at 999", () => {
    const { store } = makeStore();
    store.getState().add({ ...box, qty: 3, minOrderQty: 25 });
    expect(store.getState().lines[0]?.qty).toBe(25);
    store.getState().add({ ...box, qty: 990, minOrderQty: 25 });
    expect(store.getState().lines[0]?.qty).toBe(999);
  });

  it(`holds at most ${MAX_LINES} lines, but still merges into existing ones`, () => {
    const { store } = makeStore();
    for (let i = 0; i < MAX_LINES + 3; i++) {
      store.getState().add({ productId: `p${i}`, qty: 1 });
    }
    expect(selectCount(store.getState())).toBe(MAX_LINES);
    store.getState().add({ productId: "p0", qty: 1 });
    expect(store.getState().lines[0]?.qty).toBe(2);
  });
});

describe("setQty", () => {
  it("sets the quantity within [minOrderQty, 999]", () => {
    const { store } = makeStore();
    store.getState().add({ ...box, qty: 30 });
    const key = lineKey(box);
    store.getState().setQty(key, 10, 25);
    expect(store.getState().lines[0]?.qty).toBe(25);
    store.getState().setQty(key, 5000, 25);
    expect(store.getState().lines[0]?.qty).toBe(999);
    store.getState().setQty(key, 40, 25);
    expect(store.getState().lines[0]?.qty).toBe(40);
  });

  it("never goes below 1 and rounds", () => {
    const { store } = makeStore();
    store.getState().add({ ...box, qty: 3 });
    store.getState().setQty(lineKey(box), 0);
    expect(store.getState().lines[0]?.qty).toBe(1);
    store.getState().setQty(lineKey(box), 2.6);
    expect(store.getState().lines[0]?.qty).toBe(3);
  });

  it("ignores lines that aren't there", () => {
    const { store } = makeStore();
    store.getState().add({ ...box, qty: 1 });
    store.getState().setQty("nope:", 5);
    expect(store.getState().lines).toHaveLength(1);
  });
});

describe("remove and clear", () => {
  it("removes one line by key", () => {
    const { store } = makeStore();
    store.getState().add({ ...box, qty: 1 });
    store.getState().add({ ...pouch200, qty: 1 });
    store.getState().remove(lineKey(box));
    expect(store.getState().lines.map((l) => l.productId)).toEqual(["pouch"]);
  });

  it("clears everything", () => {
    const { store } = makeStore();
    store.getState().add({ ...box, qty: 1 });
    store.getState().clear();
    expect(selectCount(store.getState())).toBe(0);
  });
});

describe("persistence", () => {
  it("stores only lines (no prices), versioned, under ruhi-bag", () => {
    const { store, data } = makeStore();
    store.getState().add({ ...box, qty: 2 });
    const saved = JSON.parse(data.get(BAG_STORAGE_KEY) ?? "null");
    expect(saved).toEqual({
      state: {
        lines: [{ productId: "box", qty: 2, addedAt: NOW.toISOString() }],
      },
      version: BAG_VERSION,
    });
  });

  it("reads nothing until rehydrated (SSR-safe), then the stored bag", async () => {
    const stored = JSON.stringify({
      state: { lines: [{ productId: "box", qty: 2, addedAt: "x" }] },
      version: BAG_VERSION,
    });
    const { store } = makeStore({ [BAG_STORAGE_KEY]: stored });
    expect(store.getState().lines).toEqual([]);
    expect(store.persist.hasHydrated()).toBe(false);
    await store.persist.rehydrate();
    expect(store.persist.hasHydrated()).toBe(true);
    expect(store.getState().lines).toEqual([
      { productId: "box", qty: 2, addedAt: "x" },
    ]);
  });

  it("survives broken JSON in storage", async () => {
    const { store } = makeStore({ [BAG_STORAGE_KEY]: "{not json" });
    await store.persist.rehydrate();
    expect(store.getState().lines).toEqual([]);
  });
});

describe("migrateBag", () => {
  const line = { productId: "box", qty: 2, addedAt: "2026-12-01T00:00:00Z" };

  it("keeps a valid bag from an older version", () => {
    expect(migrateBag({ lines: [line] }, 0)).toEqual({ lines: [line] });
  });

  it("drops lines it can't read and anything with prices or extras", () => {
    const result = migrateBag(
      {
        lines: [
          line,
          { productId: "", qty: 1, addedAt: "x" },
          { productId: "a", qty: "2", addedAt: "x" },
          { productId: "b", qty: 1, addedAt: "x", price: 99900 },
          null,
          "box",
        ],
      },
      0,
    );
    expect(result.lines.map((l) => l.productId)).toEqual(["box", "b"]);
    expect(result.lines[1]).not.toHaveProperty("price");
  });

  it("merges duplicates and clamps quantities", () => {
    const result = migrateBag(
      {
        lines: [
          { ...line, qty: 600 },
          { ...line, qty: 600, addedAt: "later" },
          { productId: "c", qty: -4, addedAt: "x" },
        ],
      },
      1,
    );
    expect(result.lines).toEqual([
      { ...line, qty: 999 },
      { productId: "c", qty: 1, addedAt: "x" },
    ]);
  });

  it("reads a v1 bag as it was, keeping its line keys", () => {
    const v1 = { productId: "pouch", variantId: "200g", qty: 1, addedAt: "x" };
    const { lines } = migrateBag({ lines: [v1] }, 1);
    expect(lines).toEqual([v1]);
    expect(lines.map(lineKey)).toEqual(["pouch:200g"]);
  });

  it("drops a line with more fillings than any pouch holds", () => {
    const result = migrateBag(
      {
        lines: [
          line,
          {
            productId: "fyo",
            fillings: [{ id: "a", qty: 31 }],
            qty: 1,
            addedAt: "x",
          },
          {
            productId: "fyo",
            fillings: [{ id: "a", qty: 0 }],
            qty: 1,
            addedAt: "x",
          },
        ],
      },
      BAG_VERSION,
    );
    // Fillings of nothing at all leave an ordinary line.
    expect(result.lines).toEqual([
      line,
      { productId: "fyo", qty: 1, addedAt: "x" },
    ]);
  });

  it("starts empty for shapes it doesn't know", () => {
    expect(migrateBag(null, 0)).toEqual({ lines: [] });
    expect(migrateBag({ items: [line] }, 0)).toEqual({ lines: [] });
    expect(migrateBag({ lines: [line] }, BAG_VERSION + 1)).toEqual({
      lines: [],
    });
  });

  it("runs when the stored version is older", async () => {
    const stored = JSON.stringify({
      state: { lines: [line, { bad: true }] },
      version: 0,
    });
    const { store } = makeStore({ [BAG_STORAGE_KEY]: stored });
    await store.persist.rehydrate();
    expect(store.getState().lines).toEqual([line]);
  });
});
