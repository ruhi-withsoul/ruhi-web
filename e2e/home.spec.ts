import { expect, test, type Page } from "@playwright/test";

/** Console errors and uncaught exceptions while `run` goes. */
async function collectErrors(page: Page, run: () => Promise<void>) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await run();
  return errors;
}

const sections = (page: Page) => page.locator("main section[data-section]");

test.describe("home page", () => {
  test("renders each seeded section in order, in its tone", async ({
    page,
  }) => {
    await page.goto("/");
    const order = await sections(page).evaluateAll((list) =>
      list.map(
        (s) =>
          `${s.getAttribute("data-section")}:${s.getAttribute("data-tone")}`,
      ),
    );
    expect(order).toEqual([
      "hero:cream",
      "productGrid:cream",
      "collectionGrid:blush",
      "story:cream",
      "whatsAppCallout:maroon",
    ]);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "A thank you, made with care",
    );
    // No testimonials are seeded, so none show.
    await expect(page.locator("[data-section='testimonials']")).toHaveCount(0);
    await expect(page).toHaveTitle("Ruhi — Crafted with Soul");
  });

  test("opens with the illustration, not a photo", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("[data-section='hero']");
    await expect(hero.getByRole("img", { name: /open pouch/ })).toBeVisible();
    await expect(hero.locator("img")).toHaveCount(0);
  });

  test("the story shows its illustration, not a photo", async ({ page }) => {
    await page.goto("/");
    const story = page.locator("[data-section='story']");
    await expect(story.getByRole("img", { name: /lotus/ })).toBeAttached();
    await expect(story.locator("img")).toHaveCount(0);
  });

  test("Our Story has its own illustrations", async ({ page }) => {
    await page.goto("/our-story");
    const hero = page.locator("[data-section='hero']");
    await expect(hero.getByRole("img", { name: /gift box/ })).toBeVisible();
    const story = page.locator("[data-section='story']");
    await expect(
      story.getByRole("img", { name: /tied by hand/ }),
    ).toBeAttached();
    await expect(page.locator("main img")).toHaveCount(0);
  });

  test("Contact has its own illustration", async ({ page }) => {
    await page.goto("/contact");
    await expect(
      page.getByRole("main").getByRole("img", { name: /envelope/ }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(
      page.getByRole("main").getByRole("link", { name: /^Email us/ }),
    ).toHaveAttribute("href", "mailto:ruhi.withsoul@gmail.com");
  });

  test("product cards each link once to /products/<slug>", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const grid = page.locator("[data-section='productGrid']");
    const cards = grid.getByRole("article");
    await expect(cards).toHaveCount(4);
    for (const card of await cards.all()) {
      await expect(card.getByRole("link")).toHaveCount(1);
    }
    const hrefs = await cards
      .getByRole("link")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
    for (const href of hrefs) {
      expect(href).toMatch(/^\/products\/[a-z0-9-]+$/);
      expect((await request.get(href)).status(), href).toBe(200);
    }
    await expect(grid.getByRole("link", { name: /View all/ })).toHaveAttribute(
      "href",
      "/shop",
    );
  });

  test("a click anywhere on a card opens the product", async ({ page }) => {
    await page.goto("/");
    const card = page
      .locator("[data-section='productGrid']")
      .getByRole("article")
      .filter({ hasText: "The Ruhi Box" });
    // The name's link stretches over the card, so the photo area opens it too.
    await card.click({ position: { x: 24, y: 24 } });
    await expect(page).toHaveURL(/\/products\/the-ruhi-box$/);
  });

  test("collection tiles bloom in view, and are simply open under reduced motion", async ({
    page,
  }) => {
    const scale = () =>
      page
        .locator("[data-section='collectionGrid'] .petal")
        .first()
        .evaluate((petal) => {
          const { a, b } = new DOMMatrix(getComputedStyle(petal).transform);
          return Math.hypot(a, b);
        });
    await page.goto("/");
    expect(await scale()).toBe(0);
    await page
      .locator("[data-section='collectionGrid'] [data-bloom]")
      .first()
      .scrollIntoViewIfNeeded();
    await expect.poll(scale).toBeCloseTo(1, 2);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    expect(await scale()).toBeCloseTo(1, 2);
  });

  test("collection tiles link to their collections", async ({ page }) => {
    await page.goto("/");
    const links = page
      .locator("[data-section='collectionGrid']")
      .getByRole("link");
    await expect(links).toHaveText(["Thank-you", "Wedding Favours"]);
    expect(
      await links.evaluateAll((list) =>
        list.map((a) => a.getAttribute("href")),
      ),
    ).toEqual(["/collections/thank-you", "/collections/wedding-favours"]);
  });

  test("the WhatsApp button opens a chat with the message typed in", async ({
    page,
  }) => {
    await page.goto("/");
    const button = page
      .locator("[data-section='whatsAppCallout']")
      .getByRole("link", { name: "Message us on WhatsApp" });
    const href = await button.getAttribute("href");
    expect(href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(href).toContain(
      encodeURIComponent("Hello Ruhi, I would like to ask about an order."),
    );
    await expect(button).toHaveAttribute("target", "_blank");
  });

  test("describes Ruhi to search engines", async ({ page }) => {
    await page.goto("/");
    const scripts = await page
      .locator("script[type='application/ld+json']")
      .allTextContents();
    const data = scripts.map((json) => JSON.parse(json) as unknown);
    expect(data).toContainEqual(
      expect.objectContaining({ "@type": "WebSite", name: "Ruhi" }),
    );
    expect(data).toContainEqual(
      expect.objectContaining({
        "@type": "Organization",
        name: "Ruhi",
        logo: expect.stringMatching(
          /^https?:\/\/.+\/brand\/logos\/ruhi-full-maroon\.svg$/,
        ),
      }),
    );
  });

  test("has no console errors, top to bottom", async ({ page }) => {
    const errors = await collectErrors(page, async () => {
      await page.goto("/", { waitUntil: "networkidle" });
      // Scroll through so every Reveal and lazy image runs.
      for (const section of await sections(page).all()) {
        await section.scrollIntoViewIfNeeded();
      }
      await expect(
        page.locator("[data-section='whatsAppCallout'] h2"),
      ).toBeVisible();
      await page.waitForLoadState("networkidle");
    });
    expect(errors).toEqual([]);
  });
});
