import { expect, test, type BrowserContext } from "@playwright/test";

/*
 * The wedding and large-order enquiry, step by step, on the mobile and
 * desktop projects. wa.me is stubbed: the test records the URL the site
 * opens instead of leaving for WhatsApp.
 */

async function captureWhatsApp(
  context: BrowserContext,
): Promise<() => Promise<string>> {
  let resolve: (url: string) => void = () => {};
  const opened = new Promise<string>((r) => (resolve = r));
  await context.route("https://wa.me/**", (route) => {
    resolve(route.request().url());
    return route.fulfill({ contentType: "text/html", body: "<p>WhatsApp</p>" });
  });
  return () => opened;
}

test("send a wedding enquiry in four steps", async ({ page, context }) => {
  const whatsapp = await captureWhatsApp(context);
  await page.goto("/enquire");
  const sameTab = await page.evaluate(
    () => matchMedia("(pointer: coarse)").matches,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Favours your guests will keep.",
  );
  const next = page.getByRole("button", { name: "Continue" });
  const stepHeading = page.getByRole("heading", { level: 2 }).first();

  // Step 1: Continue with nothing chosen points at the first problem.
  await expect(stepHeading).toHaveText("The occasion");
  await next.click();
  await expect(page.getByText("Please choose the occasion.")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Wedding" })).toBeFocused();
  await page.getByText("Wedding", { exact: true }).click();
  await expect(page.getByText("Please choose the occasion.")).toBeHidden();
  await page.getByText("The date isn’t fixed yet").click();
  await next.click();

  // Step 2: the rough total fills in once both are chosen.
  await expect(stepHeading).toHaveText("How many, and the budget");
  // A step is not a page: the navigation loader must not start.
  await expect(page.locator(".navigation-bar")).toHaveCount(0);
  await expect(stepHeading).toBeFocused();
  await page.getByText("200 – 350", { exact: true }).click();
  await page.getByText("₹100 – 200", { exact: true }).click();
  await expect(
    page.getByText("₹20,000 – ₹70,000", { exact: true }).first(),
  ).toBeVisible();
  await next.click();

  // Step 3: packaging is a card; extras are optional.
  await expect(stepHeading).toHaveText("How they are wrapped");
  await page.getByRole("radio", { name: /^Pouches/ }).check({ force: true });
  await page.getByText("Name or monogram tags").click();
  await page.getByLabel("Colours or theme (optional)").fill("Ivory and gold");
  await next.click();

  // Step 4: Back keeps what was chosen.
  await expect(stepHeading).toHaveText("About you");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("radio", { name: /^Pouches/ })).toBeChecked();
  await next.click();

  await page.getByLabel("Your name").fill("Anjali Menon");
  await page.getByLabel("Town or city").fill("Thrissur");
  await page.getByLabel("Pincode").fill("680001");
  await page.getByRole("button", { name: "Send enquiry on WhatsApp" }).click();

  const url = new URL(await whatsapp());
  const text = url.searchParams.get("text") ?? "";
  const ref = text.match(/^Ref: (ENQ-[2-9A-HJ-NP-Z]{4})$/m)?.[1];
  expect(ref).toBeDefined();
  expect(text).toBe(
    [
      "Hello Ruhi, I would like to ask about favours for a wedding.",
      "Date: not fixed yet",
      "How many: 200 – 350",
      "Budget for each: ₹100 – 200 (about ₹20,000 – ₹70,000 in all)",
      "Packaging: Pouches",
      "Also: Name or monogram tags",
      "Colours or theme: Ivory and gold",
      "Name: Anjali Menon",
      "Delivery: Thrissur, 680001",
      `Ref: ${ref}`,
    ].join("\n"),
  );

  if (sameTab) {
    await page.waitForURL(/^https:\/\/wa\.me\//);
    await page.goBack();
  }
  await expect(page).toHaveURL(/\/enquire\/sent$/);
  await expect(page.getByTestId("enquiry-ref")).toHaveText(ref ?? "");

  // A fresh start next time.
  await page.goto("/enquire");
  await expect(stepHeading).toHaveText("The occasion");
  await expect(page.getByRole("radio", { name: "Wedding" })).not.toBeChecked();
});

test("a reload keeps the step and the choices", async ({ page }) => {
  await page.goto("/enquire");
  await page.getByText("Engagement", { exact: true }).click();
  await page.getByText("The date isn’t fixed yet").click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText("50 – 100", { exact: true }).click();
  await page.reload();
  await expect(page.getByRole("radio", { name: "50 – 100" })).toBeChecked();
  // An earlier step opens from the progress bar.
  await page.getByRole("button", { name: /^Occasion/ }).click();
  await expect(page.getByRole("radio", { name: "Engagement" })).toBeChecked();
});
