// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { makeProduct } from "@/test/product";
import { ProductDetails } from "./product-details";

afterEach(cleanup);

const food = {
  ingredients: "Cashews (98%), salt",
  allergens: "Contains cashew (a tree nut).",
  vegMark: "veg" as const,
  bestBefore: "Best within 30 days",
};

const renderDetails = (
  overrides: Parameters<typeof makeProduct>[0],
  fssaiNumber: string | null = null,
) =>
  render(
    <ProductDetails
      product={makeProduct(overrides)}
      deliveryNote="We deliver across Kochi and Thrissur."
      fssaiNumber={fssaiNumber}
    />,
  );

describe("ProductDetails", () => {
  it("shows the country of origin for every product, and no food details for non-food", () => {
    renderDetails({ food: null, countryOfOrigin: "India" });
    expect(screen.getByText("Country of origin: India")).toBeTruthy();
    expect(screen.queryByTestId("food-details")).toBeNull();
  });

  it("puts a food label in a closed “Food details” disclosure", () => {
    renderDetails({ food, countryOfOrigin: "India" }, "12345678901234");
    const details = screen.getByTestId("food-details");
    expect(details.tagName).toBe("DETAILS");
    expect(details.hasAttribute("open")).toBe(false);
    const box = within(details);
    expect(box.getByText("Food details")).toBeTruthy();
    expect(box.getByText("Cashews (98%), salt")).toBeTruthy();
    expect(box.getByText("Contains cashew (a tree nut).")).toBeTruthy();
    expect(box.getByText("Best within 30 days")).toBeTruthy();
    expect(box.getByText("India")).toBeTruthy();
    expect(box.getByText("FSSAI no. 12345678901234")).toBeTruthy();
  });

  it("names the veg mark in words; the symbol itself is hidden", () => {
    renderDetails({ food: { ...food, vegMark: "nonVeg" } });
    const details = within(screen.getByTestId("food-details"));
    expect(details.getByText("Non-vegetarian")).toBeTruthy();
    const svg = screen
      .getByTestId("food-details")
      .querySelector("svg[data-mark]");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("data-mark")).toBe("nonVeg");
  });

  it("leaves out empty label lines and the FSSAI number until it is set", () => {
    renderDetails({
      food: {
        ingredients: null,
        allergens: null,
        vegMark: null,
        bestBefore: null,
      },
    });
    const details = within(screen.getByTestId("food-details"));
    expect(details.queryByText("Ingredients")).toBeNull();
    expect(details.queryByText(/FSSAI/)).toBeNull();
    expect(details.getByText("Country of origin")).toBeTruthy();
  });
});
