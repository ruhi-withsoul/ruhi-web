// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Price } from "./price";

afterEach(cleanup);

const base = {
  price: 125000,
  compareAtPrice: null,
  priceOnRequest: false,
  variants: [],
};

const textOf = (ui: React.ReactElement) => render(ui).container.textContent;

describe("Price", () => {
  it("formats paise as rupees", () => {
    expect(textOf(<Price product={base} />)).toBe("₹1,250");
  });

  it("strikes through the compare-at price and labels it for screen readers", () => {
    const { container } = render(
      <Price product={{ ...base, compareAtPrice: 140000 }} />,
    );
    const struck = container.querySelector("s");
    expect(struck?.textContent).toBe(", was ₹1,400");
    expect(struck?.querySelector(".sr-only")?.textContent).toBe(", was ");
    // Read aloud: "₹1,250, was ₹1,400".
    expect(container.textContent).toBe("₹1,250, was ₹1,400");
  });

  it("says “Price on request”", () => {
    expect(
      textOf(
        <Price product={{ ...base, price: null, priceOnRequest: true }} />,
      ),
    ).toBe("Price on request");
  });

  it("starts “From” the lowest option when options differ", () => {
    const variants = [
      { id: "a", label: "100 g", price: null, sku: null },
      { id: "b", label: "200 g", price: 65000, sku: null },
    ];
    expect(
      textOf(<Price product={{ ...base, price: 35000, variants }} />),
    ).toBe("From ₹350");
  });
});
