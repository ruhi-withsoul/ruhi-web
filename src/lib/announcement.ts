/**
 * Announcement dismissal. The bar remembers "dismissed" in sessionStorage
 * under a key made from a hash of the text, so editing the announcement in
 * the CMS shows the new message again, even in the same session.
 */

const PREFIX = "ruhi:announcement-dismissed:";

/** FNV-1a (32-bit) as 8 hex digits: short, stable, no crypto needed. */
export function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (const char of text.normalize("NFC")) {
    // Code points, so emoji and ₹ hash the same in every engine.
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** The sessionStorage key for one announcement text. */
export function dismissalKey(text: string): string {
  return `${PREFIX}${hashText(text.trim())}`;
}
