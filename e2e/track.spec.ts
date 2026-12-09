import { expect, test } from "@playwright/test";

/*
 * /track against no database (DB_SOURCE=off in e2e): every lookup finds
 * nothing, which is the answer a wrong ref or phone gets in production.
 * The tracker itself is covered by unit tests (features/track/steps).
 */

test("asks for a reference and a mobile number, and says so clearly", async ({
  page,
}) => {
  await page.goto("/track");
  await page.getByRole("button", { name: "Find my order" }).click();
  await expect(
    page.getByText("Please enter your order reference, like RUHI-7K3M."),
  ).toBeVisible();
  const ref = page.getByLabel("Order reference");
  await expect(ref).toBeFocused();
  await expect(ref).toHaveAttribute("aria-invalid", "true");
  await expect(
    page.getByText("Please enter a mobile number", { exact: false }),
  ).toBeVisible();
});

test("fills in the reference from the thank-you page's link", async ({
  page,
}) => {
  await page.goto("/track?ref=RUHI-7K3M");
  await expect(page.getByLabel("Order reference")).toHaveValue("RUHI-7K3M");
  await expect(page.getByLabel("Mobile number")).toHaveValue("");
});

test("an order it can't find gets a gentle answer and a way to ask", async ({
  page,
}) => {
  await page.goto("/track");
  await page.getByLabel("Order reference").fill("ruhi 7k3m");
  await page.getByLabel("Mobile number").fill("98123 45678");
  await page.getByRole("button", { name: "Find my order" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "We could not find an order" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Message us on WhatsApp" }).first(),
  ).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  // The phone never goes in the address bar.
  expect(page.url()).not.toContain("9812345678");
});
