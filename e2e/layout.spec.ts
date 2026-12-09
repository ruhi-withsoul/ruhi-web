import { expect, test, type Page } from "@playwright/test";

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

test.describe("header", () => {
  test("renders the wordmark, WhatsApp and the right menu for the width", async ({
    page,
  }) => {
    await page.goto("/our-story");
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "Ruhi home" })).toBeVisible();
    await expect(
      header.getByRole("link", { name: "Message us on WhatsApp" }),
    ).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+$/);

    if (isMobile(page)) {
      await expect(
        header.getByRole("button", { name: "Open menu" }),
      ).toBeVisible();
      await expect(
        header.getByRole("navigation", { name: "Main" }),
      ).toBeHidden();
    } else {
      const nav = header.getByRole("navigation", { name: "Main" });
      await expect(nav.getByRole("link")).toHaveText([
        "Shop",
        "Collections",
        "Weddings",
        "Our Story",
        "Contact",
      ]);
      await expect(
        nav.getByRole("link", { name: "Our Story" }),
      ).toHaveAttribute("aria-current", "page");
      await expect(nav.getByRole("link", { name: "Shop" })).not.toHaveAttribute(
        "aria-current",
      );
      // One top-level category (Gifting): Shop is a plain link, no dropdown.
      await expect(nav.getByRole("button")).toHaveCount(0);
    }
  });

  test("shows a gold hairline only after scrolling", async ({ page }) => {
    await page.goto("/");
    const header = page.getByRole("banner");
    await expect(header).not.toHaveAttribute("data-scrolled");
    await page.mouse.wheel(0, 400);
    await expect(header).toHaveAttribute("data-scrolled", "");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).not.toHaveAttribute("data-scrolled");
  });
});

test.describe("mobile menu", () => {
  test.beforeEach(({ page }) => {
    test.skip(!isMobile(page), "The menu button is mobile only");
  });

  test("opens from the keyboard, closes on Esc and returns focus", async ({
    page,
  }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Open menu" });
    await button.focus();
    await page.keyboard.press("Enter");

    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(menu.getByRole("link", { name: "Our Story" })).toBeVisible();
    await expect(menu.getByText("We deliver across Kerala")).toBeVisible();
    // Page scroll is locked while open.
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).toBe("");
  });

  test("closes with the close button and on a backdrop tap", async ({
    page,
  }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Open menu" });
    const menu = page.getByRole("dialog", { name: "Menu" });

    await button.click();
    await menu.getByRole("button", { name: "Close menu" }).click();
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();

    await button.click();
    await expect(menu).toBeVisible();
    // The sheet stops short of the right edge; the strip is backdrop.
    await page.mouse.click(365, 400);
    await expect(menu).toBeHidden();
  });

  test("closes when a link is chosen and goes there", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await menu.getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(menu).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Contact us",
    );
  });
});

test("skip link is first and moves focus to the main content", async ({
  page,
}) => {
  await page.goto("/shop");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#content")).toBeFocused();
});

test("every header and footer link resolves", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("header a[href^='/'], footer a[href^='/']")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
  const unique = [...new Set(hrefs)];
  // Seeded: home, 5 menu links, 3 categories, Our Story, Contact, and
  // the policy pages under Help (drafts, which the fixture CMS shows).
  expect(unique).toEqual(
    expect.arrayContaining([
      "/",
      "/shop",
      "/collections",
      "/enquire",
      "/our-story",
      "/contact",
      "/shop/gifting/thank-you-pouches",
      "/shop/gifting/gift-boxes",
      "/shop/gifting/wedding-favours",
      "/shipping-and-delivery",
      "/returns-and-refunds",
      "/privacy",
      "/terms",
    ]),
  );
  for (const href of unique) {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
  }
  await expect(
    page.getByRole("contentinfo").getByRole("heading", { name: "Help" }),
  ).toHaveCount(1);
});

test("seeded entities have their own pages", async ({ page }) => {
  for (const [path, heading] of [
    ["/products/the-ruhi-box", "The Ruhi Box"],
    ["/collections/thank-you", "Thank-you"],
    ["/shop/gifting", "Gifting"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
});

test.describe("not found", () => {
  for (const path of [
    "/no-such-page",
    "/products/no-such-product",
    "/collections/no-such-collection",
    "/a/b/c",
  ]) {
    test(`${path} shows the 404 page`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "We couldn’t find that page",
      );
      await expect(
        page.getByRole("link", { name: "Visit the shop" }),
      ).toHaveAttribute("href", "/shop");
      // The site chrome stays, so there is a way back.
      await expect(page.getByRole("banner")).toBeVisible();
    });
  }

  test("an unknown category shows the 404 page", async ({ page }) => {
    const response = await page.goto("/shop/no-such-category");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "We couldn’t find that page",
    );
  });
});
