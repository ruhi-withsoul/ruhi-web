// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeProduct } from "@/test/product";
import { ProductCard } from "./product-card";

// next/image needs the app's image config; a plain <img> is enough here.
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element -- test stand-in
    <img src={src} alt={alt} />
  ),
}));

afterEach(cleanup);

describe("ProductCard", () => {
  it("is one link, named by the product, to its page", () => {
    render(<ProductCard product={makeProduct()} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveProperty("textContent", "The Ruhi Box");
    expect(links[0]?.getAttribute("href")).toBe("/products/the-ruhi-box");
    expect(
      screen.getByRole("heading", { level: 3, name: "The Ruhi Box" }),
    ).toBeTruthy();
    expect(screen.getByAltText("The Ruhi Box, tied with ribbon")).toBeTruthy();
  });

  it("shows price and short line, and no note when ready to send", () => {
    const { container } = render(<ProductCard product={makeProduct()} />);
    expect(screen.getByText("₹1,250")).toBeTruthy();
    expect(
      screen.getByText("Chocolates and cashews in a keepsake box."),
    ).toBeTruthy();
    expect(container.textContent).not.toMatch(/Made to order|Sold out|Min\./);
  });

  it("notes made to order with lead time, and the minimum order", () => {
    render(
      <ProductCard
        product={makeProduct({
          availability: "madeToOrder",
          leadTimeDays: 14,
          minOrderQty: 50,
        })}
      />,
    );
    expect(
      screen.getByText("Made to order · ready in 14 days · Min. 50"),
    ).toBeTruthy();
  });

  it("says sold out over the photo", () => {
    render(<ProductCard product={makeProduct({ availability: "soldOut" })} />);
    expect(screen.getByText("Sold out")).toBeTruthy();
  });

  it("takes a different heading level for /shop", () => {
    render(<ProductCard product={makeProduct()} headingLevel="h2" />);
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
  });
});
