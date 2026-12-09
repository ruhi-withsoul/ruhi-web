import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * axe-core on the key pages, on phone and desktop widths: no serious or
 * critical violations (WCAG 2.2 AA rules). Moderate and minor ones are
 * printed, not failed.
 */

const PAGES = [
  "/",
  "/shop",
  "/shop/gifting/gift-boxes",
  "/collections/thank-you",
  "/products/the-ruhi-box",
  "/privacy",
  "/contact",
  "/sign-in",
  "/enquire",
  "/track",
  "/this-page-does-not-exist",
];

async function expectNoSeriousViolations(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const serious = violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  const minor = violations.filter((v) => !serious.includes(v));
  if (minor.length > 0)
    console.log(
      `${label}: ${minor.map((v) => `${v.id} (${v.impact})`).join(", ")}`,
    );
  expect(
    serious.map((v) => ({
      id: v.id,
      impact: v.impact,
      targets: v.nodes.map((n) => n.target.join(" ")),
    })),
    label,
  ).toEqual([]);
}

// Reveal fades sections in as they scroll into view; mid-fade, axe would
// measure text at partial opacity. Reduced motion shows them at once, in
// their final colours.
test.use({ reducedMotion: "reduce" });

test.describe("accessibility (axe)", () => {
  for (const path of PAGES) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await expectNoSeriousViolations(page, path);
    });
  }

  test("/checkout with something in the bag", async ({ page }) => {
    await page.goto("/products/the-ruhi-box");
    await page.getByRole("button", { name: "Add to bag" }).click();
    await page.goto("/checkout");
    await expect(page.locator("form")).toBeVisible();
    await expectNoSeriousViolations(page, "/checkout");
  });

  test("/checkout/sent", async ({ page }) => {
    await page.goto("/checkout/sent");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(page, "/checkout/sent");
  });

  test("open food details and the bag drawer", async ({ page }) => {
    await page.goto("/products/the-ruhi-box");
    await page.getByText("Food details").click();
    await expect(page.getByText("Ingredients")).toBeVisible();
    await page.getByRole("button", { name: "Add to bag" }).click();
    await page.getByRole("button", { name: /Added · View bag/ }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectNoSeriousViolations(page, "product with drawer open");
  });
});
