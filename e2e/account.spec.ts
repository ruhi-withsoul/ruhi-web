import { expect, test } from "@playwright/test";

/*
 * Accounts without a real Supabase (CI has placeholders): what a signed-out
 * visitor sees. Signing in itself is checked by hand against a real
 * project (docs/launch-runbook.md).
 */

test("the header links to the account page", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Your account" }),
  ).toHaveAttribute("href", "/account");
});

test("the narrowest phones reach the account from the menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Your account" }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("dialog", { name: "Menu" })
    .getByRole("link", { name: "Your account" })
    .click();
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount$/);
});

test("signed out, /account asks you to sign in and comes back after", async ({
  page,
}) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Sign in" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Email me a code" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
});

test("the sign-in form asks for an email before sending anything", async ({
  page,
}) => {
  let called = false;
  await page.route("**/auth/v1/otp**", (route) => {
    called = true;
    return route.abort();
  });
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Email me a code" }).click();
  // Next.js has its own (empty) role="alert" route announcer.
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Please enter your email address." }),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  expect(called).toBe(false);
});

test("an email code goes to the code step", async ({ page }) => {
  // Stand in for Supabase Auth: accept the request, send nothing.
  await page.route("**/auth/v1/otp**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
  );
  await page.goto("/sign-in?next=/checkout");
  await page.getByLabel("Email").fill("anjali@example.com");
  await page.getByRole("button", { name: "Email me a code" }).click();
  await expect(page.getByText("We have sent a code to")).toContainText(
    "anjali@example.com",
  );
  await expect(page.getByLabel("Code from the email")).toBeFocused();
});

test("a failed sign-in link says so on the sign-in page", async ({ page }) => {
  await page.goto("/auth/callback?code=not-a-real-code&next=//evil.example");
  await expect(page).toHaveURL(/\/sign-in\?error=callback&next=%2Faccount$/);
  // Next.js has its own (empty) role="alert" route announcer.
  await expect(
    page.getByRole("alert").filter({
      hasText: "We could not finish signing you in. Please try again.",
    }),
  ).toBeVisible();
});

test("a guest checks out as a guest, with sign-in offered, not required", async ({
  page,
}) => {
  await page.goto("/products/chocolate-thank-you-pouch");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(
    page.getByRole("button", { name: "Added · View bag" }),
  ).toBeVisible();
  await page.goto("/checkout");
  await expect(page.getByText("Ordering as a guest.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Sign in", exact: true }),
  ).toHaveAttribute("href", "/sign-in?next=%2Fcheckout");
  await expect(
    page.getByRole("button", { name: "Send order on WhatsApp" }),
  ).toBeVisible();
});

test("signed out, the orders desk asks you to sign in and comes back after", async ({
  page,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Sign in" }),
  ).toBeVisible();
});

test("signed out, the team page asks you to sign in and comes back after", async ({
  page,
}) => {
  await page.goto("/admin/team");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin%2Fteam$/);
});
