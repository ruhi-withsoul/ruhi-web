import { expect, test, type BrowserContext, type Page } from "@playwright/test";

/*
 * Bag and WhatsApp checkout against the seed content (CMS_SOURCE=fixtures),
 * on both the mobile and desktop projects. wa.me is stubbed: the test
 * records the URL the site opens instead of leaving for WhatsApp.
 */

/** Resolves with the first wa.me URL the page (or a new tab) opens. */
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

const bagButton = (page: Page) =>
  page.getByRole("banner").getByRole("button", { name: /^Bag/ });

async function addToBag(page: Page, slug: string) {
  await page.goto(`/products/${slug}`);
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(
    page.getByRole("button", { name: "Added · View bag" }),
  ).toBeVisible();
  await expect(page.getByText("Added to bag", { exact: true })).toBeAttached();
}

test("add two products, check out, and send the order on WhatsApp", async ({
  page,
  context,
}) => {
  const whatsapp = await captureWhatsApp(context);

  await page.goto("/");
  await expect(bagButton(page)).toHaveAccessibleName("Bag, 0 items");
  // Asked up front: after sending, a phone may already be on its way to
  // WhatsApp, and the page can't be asked anything mid-navigation.
  const sameTab = await page.evaluate(
    () => matchMedia("(pointer: coarse)").matches,
  );

  await addToBag(page, "chocolate-thank-you-pouch");
  await expect(bagButton(page)).toHaveAccessibleName("Bag, 1 item");
  await addToBag(page, "wedding-favour-pouch");
  await expect(bagButton(page)).toHaveAccessibleName("Bag, 2 items");
  await expect(page.getByTestId("bag-count")).toHaveText("2");

  // The drawer, opened from the header.
  await bagButton(page).click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("listitem")).toHaveCount(2);
  await expect(drawer.getByTestId("subtotal")).toHaveText("₹420");
  await expect(
    drawer.getByText("Plus the items priced on request."),
  ).toBeVisible();

  // Below the minimum is not allowed: typing 3 snaps back to 25.
  const favours = drawer.getByRole("textbox", {
    name: "Quantity, Wedding Favour Pouch",
  });
  await favours.fill("3");
  await favours.blur();
  await expect(favours).toHaveValue("25");
  await expect(
    drawer.getByRole("button", {
      name: "Decrease quantity, Wedding Favour Pouch",
    }),
  ).toHaveAttribute("aria-disabled", "true");

  // More of the priced one updates the subtotal.
  await drawer
    .getByRole("button", {
      name: "Increase quantity, Chocolate Thank-you Pouch",
    })
    .click();
  await expect(drawer.getByTestId("subtotal")).toHaveText("₹840");

  await drawer.getByRole("link", { name: "Continue to checkout" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(drawer).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Checkout");

  // Sending with nothing filled in names every problem and focuses the first.
  const send = page.getByRole("button", { name: "Send order on WhatsApp" });
  await send.click();
  await expect(page.getByText("Please tell us your name.")).toBeVisible();
  await expect(
    page.getByText("Please enter a mobile number", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText("Please tell us the town or city."),
  ).toBeVisible();
  await expect(page.getByText("Please enter a 6-digit pincode.")).toBeVisible();
  await expect(page.getByText("Please choose a date.")).toBeVisible();
  const name = page.getByLabel("Your name");
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");

  await name.fill("Anjali Menon");
  await page.getByLabel("Mobile number").fill("98123 45678");
  await page.getByLabel("Town or city").fill("Thrissur");
  const pincode = page.getByLabel("Pincode");
  await pincode.fill("560001");
  await expect(
    page.getByText(
      "We deliver within Kerala for now. Tell us where, and we will see what we can do.",
    ),
  ).toBeVisible();
  await pincode.fill("680001");
  await expect(
    page.getByText("We deliver within Kerala for now.", { exact: false }),
  ).toBeHidden();

  // Favours take 10 days: the calendar opens on the earliest date.
  const neededBy = page.getByRole("combobox", { name: "Needed by" });
  await expect(
    page.getByText(/^Earliest: \d{1,2} [A-Z][a-z]{2}$/),
  ).toBeVisible();
  await neededBy.click();
  const calendar = page.getByRole("dialog", { name: "Choose a date" });
  await expect(calendar).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(calendar).toBeHidden();
  await expect(neededBy).toHaveText(/^\d{1,2} [A-Z][a-z]{2} \d{4}$/);
  const needed = await neededBy.textContent();
  await page.getByLabel("Note (optional)").fill("Gold ribbons, please.");
  await expect(page.getByText("21 / 300")).toBeVisible();

  await send.click();
  const url = new URL(await whatsapp());
  expect(url.origin + url.pathname).toMatch(/^https:\/\/wa\.me\/\d+$/);
  const text = url.searchParams.get("text") ?? "";
  const ref = text.match(/^Ref: (RUHI-[2-9A-HJ-NP-Z]{4})$/m)?.[1];
  expect(ref).toBeDefined();
  expect(text).toBe(
    [
      "Hello Ruhi, I would like to order:",
      "• Chocolate Thank-you Pouch × 2 — ₹840",
      "• Wedding Favour Pouch × 25 — price on request",
      "",
      "Subtotal: ₹840, plus price on request (delivery to be confirmed)",
      "Name: Anjali Menon",
      "Delivery: Thrissur, 680001",
      `Needed by: ${needed}`,
      "Note: Gold ribbons, please.",
      `Ref: ${ref}`,
    ].join("\n"),
  );

  // Phones go to WhatsApp in this tab, from /checkout/sent, so Back
  // returns to the thank-you page. Computers get a new tab.
  if (sameTab) {
    await page.waitForURL(/^https:\/\/wa\.me\//);
    await page.goBack();
  }
  await expect(page).toHaveURL(/\/checkout\/sent$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Thank you.",
  );
  await expect(page.getByTestId("order-ref")).toHaveText(ref ?? "");
  await expect(
    page.getByRole("link", { name: "track your order" }),
  ).toHaveAttribute("href", `/track?ref=${ref}`);
  await expect(
    page.getByRole("link", { name: "Open WhatsApp again" }),
  ).toHaveAttribute("href", url.href);

  // The bag is kept (after a reload too) until they say it was sent.
  await page.reload();
  await expect(bagButton(page)).toHaveAccessibleName("Bag, 2 items");
  await page
    .getByRole("button", { name: "I have sent it — clear my bag" })
    .click();
  await expect(
    page.getByText("Your bag is clear.", { exact: false }),
  ).toBeVisible();
  await expect(bagButton(page)).toHaveAccessibleName("Bag, 0 items");
  await page.reload();
  await expect(bagButton(page)).toHaveAccessibleName("Bag, 0 items");
});

test("the form is kept when going back to the bag", async ({ page }) => {
  await addToBag(page, "the-ruhi-box");
  await page.goto("/checkout");
  await page.getByLabel("Your name").fill("Rahul");
  await page.getByLabel("Mobile number").fill("94471 23456");
  await page.getByLabel("Town or city").fill("Kottayam");
  await page.goto("/products/the-ruhi-box");
  await page.goto("/checkout");
  await expect(page.getByLabel("Your name")).toHaveValue("Rahul");
  await expect(page.getByLabel("Mobile number")).toHaveValue("94471 23456");
  await expect(page.getByLabel("Town or city")).toHaveValue("Kottayam");
});

test("a sold-out product in the bag blocks checkout with a clear note", async ({
  page,
}) => {
  // Added while it was in stock; it has sold out since.
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem(
      "ruhi-bag",
      JSON.stringify({
        state: {
          lines: [
            {
              productId: "seed-product-the-ruhi-box",
              qty: 1,
              addedAt: "2026-11-30T10:00:00Z",
            },
            {
              productId: "seed-product-rose-and-chocolate-box",
              qty: 1,
              addedAt: "2026-11-30T10:00:00Z",
            },
          ],
        },
        version: 1,
      }),
    );
  });
  await page.goto("/checkout");
  const summary = page.getByRole("region", { name: "Your order" });
  const soldOut = summary
    .getByRole("listitem")
    .filter({ hasText: "Rose and Chocolate Box" });
  await expect(soldOut.getByText("Sold out for now.")).toBeVisible();
  await expect(summary.getByTestId("subtotal")).toHaveText("₹1,250");
  await expect(
    page.getByText("Please remove the items marked above to continue."),
  ).toBeVisible();
  const send = page.getByRole("button", { name: "Send order on WhatsApp" });
  await expect(send).toHaveAttribute("aria-disabled", "true");

  await soldOut.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(soldOut).toHaveCount(0);
  await expect(
    page.getByText("Please remove the items marked above to continue."),
  ).toBeHidden();
  await expect(send).not.toHaveAttribute("aria-disabled");
});

test("an empty bag says so warmly and points to the shop", async ({ page }) => {
  await page.goto("/");
  await bagButton(page).click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await expect(drawer.getByText("Your bag is empty.")).toBeVisible();
  await expect(
    drawer.getByRole("link", { name: "Browse the shop" }),
  ).toHaveAttribute("href", "/shop");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(bagButton(page)).toBeFocused();
});

test("sold-out products have no Add to bag", async ({ page }) => {
  await page.goto("/products/rose-and-chocolate-box");
  await expect(page.getByText("Sold out for now.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to bag" })).toHaveCount(0);
});

test("fill your own: choose fillings, see the price add up, and order it", async ({
  page,
  context,
}) => {
  const whatsapp = await captureWhatsApp(context);
  await page.goto("/products/fill-your-own-pouch");

  // ₹120 for the pouch with the cheapest filling that can be chosen (₹30).
  await expect(page.getByText("From ₹150", { exact: true })).toBeVisible();
  const picker = page.getByRole("group", { name: "Fill it your way" });
  await expect(picker.getByText("Choose up to 3.")).toBeVisible();
  // Sold out: listed, but nothing to press.
  await expect(picker.getByText("Sold out for now.")).toBeVisible();
  await expect(
    picker.getByRole("button", { name: "Increase quantity, Pistachios" }),
  ).toHaveCount(0);

  // Nothing chosen yet: the button says why instead of adding.
  const add = page.getByRole("button", { name: "Add to bag" });
  await expect(add).toHaveAttribute("aria-disabled", "true");
  // aria-disabled, not disabled: people can still press it and hear why.
  // Playwright waits for "enabled" unless forced.
  await add.click({ force: true });
  await expect(
    page.getByText("Choose at least one filling first.").first(),
  ).toBeVisible();
  await expect(bagButton(page)).toHaveAccessibleName("Bag, 0 items");

  const more = (name: string) =>
    picker.getByRole("button", { name: `Increase quantity, ${name}` });
  await more("Roasted cashews").click();
  await more("Roasted cashews").click();
  await more("Dates").click();
  await expect(picker.getByText("3 of 3 chosen. That fills it.")).toBeVisible();
  // Full: every + rests.
  await expect(more("Almonds")).toHaveAttribute("aria-disabled", "true");
  // ₹120 + 2 × ₹90 + ₹60.
  await expect(page.getByText("Comes to ₹360 each")).toBeVisible();

  await add.click();
  await expect(
    page.getByRole("button", { name: "Added · View bag" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Added · View bag" }).click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await expect(
    drawer.getByText("With 2 × Roasted cashews, Dates"),
  ).toBeVisible();
  await expect(drawer.getByTestId("subtotal")).toHaveText("₹360");

  await drawer.getByRole("link", { name: "Continue to checkout" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await page.getByLabel("Your name").fill("Anjali Menon");
  await page.getByLabel("Mobile number").fill("98123 45678");
  await page.getByLabel("Town or city").fill("Thrissur");
  await page.getByLabel("Pincode").fill("680001");
  await page.getByRole("combobox", { name: "Needed by" }).click();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Send order on WhatsApp" }).click();

  const text = new URL(await whatsapp()).searchParams.get("text") ?? "";
  expect(text).toContain(
    "• Fill-your-own Pouch × 1 — ₹360\n  with 2 × Roasted cashews, Dates",
  );
  expect(text).toContain("Subtotal: ₹360 (delivery to be confirmed)");
});
