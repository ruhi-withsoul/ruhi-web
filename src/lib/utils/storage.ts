import type { z } from "zod";

/*
 * Browser storage that never throws. localStorage and sessionStorage can
 * fail (private mode, blocked or full storage); every feature that keeps
 * something there treats it as a nicety, so failures fall back quietly.
 */

type Area = "local" | "session";

const area = (where: Area): Storage =>
  where === "local" ? localStorage : sessionStorage;

/**
 * The stored JSON under `key`, checked against `schema`; `fallback` when
 * missing, unreadable or the wrong shape (stored data is outside input).
 */
export function readStored<T>(
  where: Area,
  key: string,
  schema: z.ZodType<T>,
  fallback: T,
): T {
  try {
    const raw = area(where).getItem(key);
    if (raw === null) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

/** Store `value` as JSON under `key`. */
export function writeStored(where: Area, key: string, value: unknown): void {
  try {
    area(where).setItem(key, JSON.stringify(value));
  } catch {
    // Not remembered; the page still works.
  }
}

/** Forget `key`. */
export function removeStored(where: Area, key: string): void {
  try {
    area(where).removeItem(key);
  } catch {
    // Nothing to do.
  }
}

/** Whether anything is stored under `key`. */
export function hasStored(where: Area, key: string): boolean {
  try {
    return area(where).getItem(key) !== null;
  } catch {
    return false;
  }
}
