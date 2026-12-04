import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { hasStored, readStored, removeStored, writeStored } from "./storage";

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  };
}

const schema = z.object({ count: z.number() });

describe("storage", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    vi.stubGlobal("sessionStorage", memoryStorage());
  });
  afterEach(() => vi.unstubAllGlobals());

  it("round-trips JSON in the chosen area", () => {
    writeStored("session", "k", { count: 2 });
    expect(readStored("session", "k", schema, { count: 0 })).toEqual({
      count: 2,
    });
    expect(readStored("local", "k", schema, { count: 0 })).toEqual({
      count: 0,
    });
  });

  it("falls back when missing, malformed or the wrong shape", () => {
    expect(readStored("local", "k", schema, null)).toBeNull();
    localStorage.setItem("k", "{not json");
    expect(readStored("local", "k", schema, null)).toBeNull();
    localStorage.setItem("k", JSON.stringify({ count: "2" }));
    expect(readStored("local", "k", schema, null)).toBeNull();
  });

  it("removes and reports presence", () => {
    writeStored("local", "k", 1);
    expect(hasStored("local", "k")).toBe(true);
    removeStored("local", "k");
    expect(hasStored("local", "k")).toBe(false);
  });

  it("never throws when storage is blocked", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
    });
    expect(readStored("local", "k", schema, null)).toBeNull();
    expect(() => writeStored("local", "k", 1)).not.toThrow();
    expect(() => removeStored("local", "k")).not.toThrow();
    expect(hasStored("local", "k")).toBe(false);
  });
});
