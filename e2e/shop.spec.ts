import { expect, test, type Locator, type Page } from "@playwright/test";

/*
 * Shop, category and product pages against the seed content
 * (CMS_SOURCE=fixtures). Runs on both the mobile and desktop projects.
 */

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

/**
 * Waits until React has hydrated `element`, i.e. its event handlers work.
 * The page shows (streamed HTML) a moment before that, so a key press or
 * scroll straight after goto() can land on a node with no handler yet.
 * React keeps each hydrated node's props on a `__reactProps$…` key.
 */
async function hydrated(element: Locator) {
  await expect(element).toBeVisible();
  await expect
    .poll(() =>
      element.evaluate((node) =>
        Object.keys(node).some((key) => key.startsWith("__reactProps$")),
      ),
    )
    .toBe(true);
}

/** The text a WhatsApp link pre-types, decoded. */
async function whatsappText(link: Locator): Promise<string> {
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  return new URL(href ?? "").searchParams.get("text") ?? "";
}

/** Card headings on the current page. Visible only: after a soft
 * navigation, Next keeps the previous page in the DOM, hidden. */
const cardNames = (page: Page) =>
  page.locator("main article h2:visible").allTextContents();

const sortBy = (page: Page) => page.getByRole("combobox", { name: "Sort by" });

const orderButton = (page: Page) =>
  page.getByRole("link", { name: "Order on WhatsApp" });

test.describe("shop to order", () => {
  test("/shop → category → product → quantity → WhatsApp message", async ({
    page,
  }) => {
    await page.goto("/shop");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Everything we make",
    );
    // Visible only: Next keeps the page before it in the document, hidden.
    const category = page.locator("main").getByRole("combobox", {
      name: "Category",
    });
    await expect(category).toHaveText("All");

    await category.click();
    await page.getByRole("option", { name: "Thank-you Pouches" }).click();
    await expect(page).toHaveURL(/\/shop\/gifting\/thank-you-pouches$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Thank-you Pouches",
    );
    await expect(category).toHaveText("Thank-you Pouches");

    await page.getByRole("link", { name: "Chocolate Thank-you Pouch" }).click();
    await expect(page).toHaveURL(/\/products\/chocolate-thank-you-pouch$/);

    const increase = page.getByRole("button", { name: "Increase quantity" });
    await increase.click();
    await increase.click();
    await expect(page.getByLabel("Quantity", { exact: true })).toHaveValue("3");

    const text = await whatsappText(orderButton(page));
    expect(text).toBe(
      [
        "Hello Ruhi, I would like to order:",
        "• Chocolate Thank-you Pouch × 3 — ₹1,260",
        "https://example.com/products/chocolate-thank-you-pouch",
        "Needed by:",
        "Delivery city:",
      ].join("\n"),
    );
    await expect(orderButton(page)).toHaveAttribute("target", "_blank");
  });

  test("a typed quantity is kept; below the minimum order it snaps up", async ({
    page,
  }) => {
    await page.goto("/products/wedding-favour-pouch");
    const quantity = page.getByLabel("Quantity", { exact: true });
    await expect(quantity).toHaveValue("25");
    await expect(page.getByText("Minimum order: 25")).toBeVisible();

    await quantity.fill("40");
    await quantity.press("Enter");
    // Price on request: no price in the message.
    let text = await whatsappText(orderButton(page));
    expect(text).toContain("• Wedding Favour Pouch × 40\n");
    expect(text).not.toContain("₹");

    await quantity.fill("3");
    await quantity.blur();
    await expect(quantity).toHaveValue("25");
    text = await whatsappText(orderButton(page));
    expect(text).toContain("× 25");
  });

  test("choosing an option changes the price, the URL and the message", async ({
    page,
  }) => {
    await page.goto("/products/cashew-thank-you-pouch");
    const main = page.locator("main");
    await expect(main.getByText("₹350", { exact: true })).toBeVisible();

    await page.getByText("200 g", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "200 g" })).toBeChecked();
    await expect(main.getByText("₹650", { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\?variant=200-g$/);
    expect(await whatsappText(orderButton(page))).toContain(
      "• Cashew Thank-you Pouch, 200 g × 1 — ₹650",
    );

    // The URL is shareable: opening it selects the same option.
    await page.reload();
    await expect(page.getByRole("radio", { name: "200 g" })).toBeChecked();
    await expect(main.getByText("₹650", { exact: true })).toBeVisible();
  });
});

test.describe("sorting", () => {
  test("?sort=price-asc puts the cheapest first and price on request last", async ({
    page,
  }) => {
    await page.goto("/shop?sort=price-asc");
    await expect(sortBy(page)).toHaveText("Price: low to high");
    await expect
      .poll(() => cardNames(page))
      .toEqual([
        // From ₹150: the pouch with its cheapest filling.
        "Fill-your-own Pouch",
        "Wedding Favour Box",
        "Cashew Thank-you Pouch",
        // From ₹380.
        "Fill-your-own Box",
        "Chocolate Thank-you Pouch",
        "Rose and Cashew Pouch",
        "The Ruhi Box",
        "Rose and Chocolate Box",
        "Celebration Box",
        "Wedding Favour Pouch",
      ]);
  });

  test("changing the select reorders in place and updates ?sort=", async ({
    page,
  }) => {
    await page.goto("/shop");
    const select = sortBy(page);
    await expect(select).toHaveText("Featured");

    await select.click();
    await page.getByRole("option", { name: "Price: high to low" }).click();
    await expect(page).toHaveURL(/\/shop\?sort=price-desc$/);
    await expect
      .poll(async () => (await cardNames(page)).slice(0, 2))
      .toEqual(["Celebration Box", "Rose and Chocolate Box"]);
    expect((await cardNames(page)).at(-1)).toBe("Wedding Favour Pouch");

    // Back to the default: the URL is clean again.
    await select.focus();
    await page.keyboard.press("Home");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/shop$/);
  });

  test("an unknown ?sort= falls back to featured", async ({ page }) => {
    await page.goto("/shop?sort=cheapest");
    await expect(sortBy(page)).toHaveText("Featured");
    // Featured first (by name), then the rest by name.
    await expect
      .poll(async () => (await cardNames(page))[0])
      .toBe("Cashew Thank-you Pouch");
  });
});

test.describe("not found", () => {
  for (const path of ["/shop/nope", "/shop/gifting/nope", "/products/nope"]) {
    test(`${path} is a 404`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
    });
  }
});

test.describe("sold out", () => {
  test("it can’t be ordered, and “Ask when it’s back” asks on WhatsApp", async ({
    page,
  }) => {
    await page.goto("/shop");
    const card = page
      .getByRole("article")
      .filter({ hasText: "Rose and Chocolate Box" });
    await expect(card.getByText("Sold out")).toBeVisible();

    await page.goto("/products/rose-and-chocolate-box");
    await expect(
      page.locator("[data-gallery]").getByText("Sold out"),
    ).toBeVisible();
    await expect(orderButton(page)).toHaveCount(0);
    await expect(page.getByLabel("Quantity", { exact: true })).toHaveCount(0);
    const ask = page.getByRole("link", { name: "Ask when it’s back" });
    expect(await whatsappText(ask)).toBe(
      "Hello Ruhi, I am interested in Rose and Chocolate Box. Will it be available again?",
    );
  });
});

test.describe("gallery", () => {
  const track = (page: Page) => page.locator("[data-gallery-track]");
  const scrolledTo = (page: Page) =>
    track(page).evaluate((el) => Math.round(el.scrollLeft / el.clientWidth));

  test("the first photo loads at once, the rest lazily", async ({ page }) => {
    await page.goto("/products/the-ruhi-box");
    const images = track(page).locator("img");
    await expect(images).toHaveCount(3);
    await expect(images.nth(0)).toHaveAttribute("fetchpriority", "high");
    await expect(images.nth(1)).toHaveAttribute("loading", "lazy");
    await expect(images.nth(0)).toHaveAttribute(
      "alt",
      "Placeholder image for The Ruhi Box",
    );
  });

  test("dots (phones) or thumbnails (desktop) switch photos", async ({
    page,
  }) => {
    await page.goto("/products/the-ruhi-box");
    const photo3 = page.getByRole("button", { name: "Show photo 3 of 3" });
    await expect(photo3).toHaveCount(1); // only the visible set is exposed
    await photo3.click();
    await expect(photo3).toHaveAttribute("aria-current", "true");
    await expect.poll(() => scrolledTo(page)).toBe(2);
    if (!isMobile(page)) {
      // Thumbnails: an image inside each button.
      await expect(photo3.locator("img")).toHaveCount(1);
    }
  });

  test("swiping (scrolling the track) moves the current dot", async ({
    page,
  }) => {
    test.skip(!isMobile(page), "dots are for phones");
    await page.goto("/products/the-ruhi-box");
    await hydrated(track(page));
    await track(page).evaluate((el) =>
      el.scrollTo({ left: el.clientWidth, behavior: "instant" }),
    );
    await expect(
      page.getByRole("button", { name: "Show photo 2 of 3" }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("arrow keys move between photos", async ({ page }) => {
    await page.goto("/products/the-ruhi-box");
    await hydrated(track(page));
    await track(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => scrolledTo(page)).toBe(1);
    await page.keyboard.press("End");
    await expect.poll(() => scrolledTo(page)).toBe(2);
  });
});

test.describe("breadcrumbs", () => {
  test("link each step of the path, ending on the current page", async ({
    page,
  }) => {
    await page.goto("/products/wedding-favour-box");
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    // The product streams in over its skeleton; read the trail once shown.
    await expect(crumbs).toBeVisible();
    const hrefs = await crumbs
      .getByRole("link")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual([
      "/",
      "/shop",
      "/shop/gifting",
      "/shop/gifting/wedding-favours",
    ]);
    await expect(crumbs.locator("[aria-current='page']")).toHaveText(
      "Wedding Favour Box",
    );

    await crumbs.getByRole("link", { name: "Wedding Favours" }).click();
    await expect(page).toHaveURL(/\/shop\/gifting\/wedding-favours$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wedding Favours",
    );
  });

  test("emit BreadcrumbList and Product JSON-LD", async ({ page }) => {
    await page.goto("/products/wedding-favour-pouch");
    const data = await page
      .locator("script[type='application/ld+json']")
      .evaluateAll((scripts) =>
        scripts.map((s) => JSON.parse(s.textContent ?? "{}")),
      );
    const types = data.map((d) => d["@type"]);
    expect(types).toContain("BreadcrumbList");
    const product = data.find((d) => d["@type"] === "Product");
    expect(product?.name).toBe("Wedding Favour Pouch");
    // Price on request: no offer.
    expect(product).not.toHaveProperty("offers");
    await expect(page.locator("link[rel='canonical']")).toHaveAttribute(
      "href",
      "https://example.com/products/wedding-favour-pouch",
    );
  });
});

test.describe("collections", () => {
  test("/collections links to each collection, shown in the editor's order", async ({
    page,
  }) => {
    await page.goto("/collections");
    // Scoped to main: the footer links the category of the same name.
    await page
      .locator("main")
      .getByRole("link", { name: "Wedding Favours" })
      .click();
    await expect(page).toHaveURL(/\/collections\/wedding-favours$/);
    // The page opens in its tile's ground, with a plant instead of a photo.
    // (Next.js keeps the page before it in the document, hidden.)
    const header = page.locator("main header:visible");
    await expect(header).toHaveAttribute("data-tone", "plum");
    await expect(header.locator("[data-bloom]")).toBeVisible();
    await expect(header.locator("img")).toHaveCount(0);
    await expect
      .poll(() => cardNames(page))
      .toEqual([
        "Celebration Box",
        "Wedding Favour Pouch",
        "Wedding Favour Box",
      ]);
  });
});

test("robots.txt and sitemap.xml", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /styleguide");
  expect(robots).toContain("Disallow: /api/");
  expect(robots).toContain("Sitemap: https://example.com/sitemap.xml");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of [
    "/shop",
    "/shop/gifting/gift-boxes",
    "/collections/thank-you",
    "/products/the-ruhi-box",
  ]) {
    expect(sitemap).toContain(`<loc>https://example.com${path}</loc>`);
  }
  expect(sitemap).toContain("<lastmod>");
});
