import { z } from "zod";

/**
 * A string field read into one stored form by `read` (null when it can't
 * be), else an issue with `message`. For values people type in many ways,
 * like phone numbers and order refs.
 */
export function readAs(
  read: (value: string) => string | null,
  message: string,
) {
  return z.string().transform((value, ctx) => {
    const stored = read(value);
    if (stored !== null) return stored;
    ctx.addIssue({ code: "custom", message });
    return z.NEVER;
  });
}
