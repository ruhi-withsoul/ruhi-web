/**
 * Server logs for content problems. Messages name the entry so an editor
 * can find and fix it in Contentful.
 */
export const cmsLog = {
  /** An entry was left out because it is invalid. */
  skipped(kind: string, entry: { id: string; label?: string }, reason: string) {
    const name = entry.label ? `"${entry.label}" ` : "";
    console.error(
      `[cms] Skipped ${kind} ${name}(entry ${entry.id}): ${reason}`,
    );
  },
  /** Something is off but the entry is still usable. */
  warn(message: string) {
    console.warn(`[cms] ${message}`);
  },
  /** Development-only nudges (e.g. missing alt text). */
  devWarn(message: string) {
    if (process.env.NODE_ENV === "development")
      console.warn(`[cms] ${message}`);
  },
};
