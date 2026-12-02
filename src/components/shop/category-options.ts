import type { SelectOption } from "@/components/ui/select";
import type { CategoryNode } from "@/lib/cms";
import { routes } from "@/lib/routes";

/**
 * The category tree as select options, each valued by its page: "All", then
 * every category in order, indented under its parent.
 */
export function categoryOptions(
  tree: readonly CategoryNode[],
): SelectOption<string>[] {
  const flatten = (
    nodes: readonly CategoryNode[],
    depth: number,
  ): SelectOption<string>[] =>
    nodes.flatMap((node) => [
      { value: routes.category(node.path), label: node.name, depth },
      ...flatten(node.children, depth + 1),
    ]);
  return [{ value: routes.shop, label: "All" }, ...flatten(tree, 0)];
}

/** A category's place in that list (All is 0): picks its band and plant. */
export function categoryIndex(
  tree: readonly CategoryNode[],
  path: readonly string[],
): number {
  const href = routes.category(path);
  return Math.max(
    0,
    categoryOptions(tree).findIndex((option) => option.value === href),
  );
}
