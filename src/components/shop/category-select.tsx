"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import type { CategoryNode } from "@/lib/cms";
import { routes } from "@/lib/routes";
import { categoryOptions } from "./category-options";
import { startNavigation } from "@/features/navigation/navigation-store";

type CategorySelectProps = {
  tree: readonly CategoryNode[];
  /** The current category's path; empty on /shop. */
  currentPath?: readonly string[];
};

/** Filter the shop by category: each option is that category's page. */
export function CategorySelect({
  tree,
  currentPath = [],
}: CategorySelectProps) {
  const router = useRouter();
  return (
    <Select
      label="Category"
      options={categoryOptions(tree)}
      value={
        currentPath.length > 0 ? routes.category(currentPath) : routes.shop
      }
      onChange={(href) => {
        startNavigation(href);
        router.push(href);
      }}
    />
  );
}
