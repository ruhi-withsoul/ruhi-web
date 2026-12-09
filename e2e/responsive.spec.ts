import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  [320, 568],
  [375, 812],
  [430, 932],
  [640, 900],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
  [3840, 2160],
] as const;

const PAGES = [
  "/",
  "/shop",
  "/shop/gifting",
  "/products/cashew-thank-you-pouch",
  "/collections",
  "/collections/wedding-favours",
  "/checkout",
  "/contact",
];

test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, "Sets its own viewports; once is enough");
});

for (const [width, height] of VIEWPORTS) {
  test(`every page fits at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of PAGES) {
      await page.goto(path);
      // Measure the page, not the skeleton it streams in over.
      await expect(page.locator("main h1").first(), path).toBeVisible();
      const layout = await page.evaluate(() => {
        const left = (selector: string) =>
          document.querySelector(selector)?.getBoundingClientRect().left;
        return {
          overflow:
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
          logo:
            document
              .querySelector("header img[alt='Ruhi home']")
              ?.getBoundingClientRect().width ?? 0,
          headerLeft: left("header > div"),
          footerLeft: left("footer > div"),
        };
      });
      expect(layout.overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(
        0,
      );
      // Brand rule: the wordmark is never narrower than 80px.
      expect(layout.logo, `${path} logo`).toBeGreaterThanOrEqual(80);
      // …and leaves most of a phone's header free.
      expect(layout.logo / width, `${path} logo`).toBeLessThan(0.3);
      expect(layout.headerLeft, path).toBe(layout.footerLeft);
    }
  });
}

test("the hero fills exactly one screen, buttons in view", async ({ page }) => {
  for (const [width, height] of [
    [375, 667],
    [375, 812],
    [768, 1024],
    [844, 390],
    [1280, 720],
    [1440, 780],
    [1920, 960],
    [2560, 1440],
    [3840, 2160],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const size = `${width} × ${height}`;
    const hero = page.locator("[data-section='hero']");
    const box = await hero.boundingBox();
    const bottom = (box?.y ?? 0) + (box?.height ?? 0);
    expect(Math.abs(bottom - height), size).toBeLessThanOrEqual(1);
    for (const link of await hero.getByRole("link").all()) {
      const linkBox = await link.boundingBox();
      expect(
        (linkBox?.y ?? Infinity) + (linkBox?.height ?? 0),
        size,
      ).toBeLessThanOrEqual(height);
    }
  }
});

test("the layout fills a 4K screen instead of staying laptop-sized", async ({
  page,
}) => {
  await page.setViewportSize({ width: 3840, height: 2160 });
  await page.goto("/shop");
  const grid = page.locator("main ul:has(article)");
  // /shop swaps its static grid for the ?sort= aware one after load, and a
  // box read mid-swap is null; poll until the grid has settled.
  await expect
    .poll(async () => (await grid.boundingBox())?.width ?? 0)
    .toBeGreaterThan(3840 * 0.6);
});

test("the product photo fits a laptop screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/products/cashew-thank-you-pouch");
  // The product streams in over its skeleton; measure the real gallery.
  const gallery = page.locator("[data-gallery]");
  await expect(gallery).toBeVisible();
  const box = await gallery.boundingBox();
  expect((box?.y ?? Infinity) + (box?.height ?? 0)).toBeLessThanOrEqual(900);
});
