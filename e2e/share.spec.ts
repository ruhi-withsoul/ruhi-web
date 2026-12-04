import { expect, test, type APIRequestContext } from "@playwright/test";

/*
 * Share previews: each kind of page names its generated card in both the
 * Open Graph and Twitter tags, and the card is a 1200 × 630 PNG.
 * Plain HTTP, so it runs once (the desktop project).
 */

const ROUTES: [page: string, image: string][] = [
  ["/", "/opengraph-image"],
  ["/products/the-ruhi-box", "/products/the-ruhi-box/opengraph-image"],
  [
    "/products/wedding-favour-pouch",
    "/products/wedding-favour-pouch/opengraph-image",
  ],
  ["/shop/gifting/gift-boxes", "/share-image/category/gifting/gift-boxes"],
  ["/collections/thank-you", "/collections/thank-you/opengraph-image"],
  ["/shop", "/shop/opengraph-image"],
  ["/collections", "/collections/opengraph-image"],
  // A CMS page without a share image of its own: the brand card.
  ["/our-story", "/opengraph-image"],
];

const meta = (html: string, key: string) =>
  new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`).exec(
    html,
  )?.[1];

/** Width and height from a PNG's IHDR chunk. */
async function pngSize(request: APIRequestContext, path: string) {
  const response = await request.get(path);
  expect(response.status(), path).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  const bytes = await response.body();
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

test.describe("share previews", () => {
  test.skip(({ isMobile }) => isMobile, "HTTP only; once is enough");

  for (const [page, image] of ROUTES) {
    test(`${page} points Open Graph and Twitter at its card`, async ({
      request,
    }) => {
      const html = await (await request.get(page)).text();
      for (const key of ["og:image", "twitter:image"]) {
        const url = meta(html, key);
        expect(url && new URL(url).pathname, `${page} ${key}`).toBe(image);
      }
      expect(meta(html, "twitter:card")).toBe("summary_large_image");
      expect(meta(html, "og:image:width")).toBe("1200");
      expect(meta(html, "og:image:height")).toBe("630");
      expect(await pngSize(request, image)).toEqual({
        width: 1200,
        height: 630,
      });
    });
  }
});
