/**
 * The CMS hosts a browser talks to, in one place: images load from one,
 * and the editor's live preview frames the site from the other. Read by
 * the image URL builder and the Content-Security-Policy (next.config.ts).
 * Swapping CMS means changing these two lines (and lib/cms/contentful).
 * Kept free of imports so next.config.ts can load it directly.
 */
export const CMS_HOSTS = {
  /** Where CMS images are served (and resized). */
  images: "images.ctfassets.net",
  /** The editor app, which shows the site in an iframe for live preview. */
  editor: "app.contentful.com",
} as const;
