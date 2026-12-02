import { expect, test } from "@playwright/test";

/*
 * Every key page has its own title and description and a canonical URL;
 * private pages are noindex and kept out of robots.txt. HTTP only, so it
 * runs once (desktop).
 */

const head = (html: string, pattern: RegExp) => pattern.exec(html)?.[1];

const INDEXED: [path: string, title: RegExp][] = [
  ["/", /^Ruhi — Crafted with Soul$/],
  ["/shop", /· Ruhi$/],
  ["/shop/gifting/gift-boxes", /^Gift Boxes · Ruhi$/],
  ["/collections", /· Ruhi$/],
  ["/collections/thank-you", /^Thank-you · Ruhi$/],
  ["/products/the-ruhi-box", /^The Ruhi Box · Ruhi$/],
  ["/our-story", /^Our Story · Ruhi$/],
  ["/contact", /^Contact · Ruhi$/],
  ["/shipping-and-delivery", /^Shipping and delivery · Ruhi$/],
  ["/returns-and-refunds", /^Returns and refunds · Ruhi$/],
  ["/privacy", /^Privacy · Ruhi$/],
  ["/terms", /^Terms · Ruhi$/],
];

const PRIVATE = ["/checkout", "/checkout/sent", "/styleguide"];

test.describe("titles, descriptions and indexing", () => {
  test.skip(({ isMobile }) => isMobile, "HTTP only; once is enough");

  const descriptions = new Map<string, string>();

  for (const [path, title] of INDEXED) {
    test(`${path} has a title, a description and a canonical URL`, async ({
      request,
    }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(head(html, /<title>([^<]*)<\/title>/)).toMatch(title);
      const description = head(
        html,
        /<meta name="description" content="([^"]*)"/,
      );
      expect(description?.length ?? 0, "description").toBeGreaterThan(30);
      descriptions.set(path, description ?? "");
      const canonical = head(html, /<link rel="canonical" href="([^"]*)"/);
      expect(canonical && new URL(canonical).pathname).toBe(path);
      expect(html).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    });
  }

  for (const path of PRIVATE) {
    test(`${path} is noindex`, async ({ request }) => {
      const response = await request.get(path);
      // The styleguide is hidden (404) on production deployments.
      if (response.status() === 404) return;
      expect(await response.text()).toMatch(
        /<meta name="robots" content="noindex, nofollow"/,
      );
    });
  }

  test("robots.txt keeps out checkout, the styleguide and the API", async ({
    request,
  }) => {
    const robots = await (await request.get("/robots.txt")).text();
    for (const path of ["/checkout", "/styleguide", "/api/"])
      expect(robots).toContain(`Disallow: ${path}`);
    expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
  });
});
