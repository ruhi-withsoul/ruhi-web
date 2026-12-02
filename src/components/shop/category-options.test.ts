import { describe, expect, it } from "vitest";
import type { CategoryNode } from "@/lib/cms";
import { categoryOptions } from "./category-options";

const node = (path: string[], name: string, children: CategoryNode[] = []) =>
  ({ path, name, children }) as CategoryNode;

describe("categoryOptions", () => {
  it("lists All, then each category indented under its parent", () => {
    const tree = [
      node(["gifting"], "Gifting", [
        node(["gifting", "gift-boxes"], "Gift Boxes"),
      ]),
      node(["clothing"], "Clothing"),
    ];
    expect(categoryOptions(tree)).toEqual([
      { value: "/shop", label: "All" },
      { value: "/shop/gifting", label: "Gifting", depth: 0 },
      { value: "/shop/gifting/gift-boxes", label: "Gift Boxes", depth: 1 },
      { value: "/shop/clothing", label: "Clothing", depth: 0 },
    ]);
  });
});
