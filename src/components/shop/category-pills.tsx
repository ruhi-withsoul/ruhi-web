import Link from "next/link";
import { pillClassName } from "@/components/ui/pill";
import type { CategoryNode } from "@/lib/cms";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";

type CategoryPillsProps = {
  tree: readonly CategoryNode[];
  /** The current category's path; empty on /shop. */
  currentPath?: readonly string[];
  className?: string;
};

type Row = { label: string; items: { name: string; path: string[] }[] };

const key = (path: readonly string[]) => path.join("/");

/**
 * Rows of pills: the top level, then the children of each category along
 * the current path. With a single top-level category, /shop shows its
 * children straight away (one pill alone wouldn't help anyone choose).
 */
export function categoryRows(
  tree: readonly CategoryNode[],
  currentPath: readonly string[],
): Row[] {
  const rows: Row[] = [{ label: "Categories", items: [...tree] }];
  const branch =
    currentPath.length === 0 && tree.length === 1
      ? (tree[0]?.path ?? [])
      : currentPath;
  let level = tree;
  for (let depth = 1; depth <= branch.length; depth++) {
    const node = level.find((n) => key(n.path) === key(branch.slice(0, depth)));
    if (!node || node.children.length === 0) break;
    rows.push({ label: node.name, items: node.children });
    level = node.children;
  }
  return rows;
}

/**
 * Category links as pills. The current category is aria-current="page";
 * its ancestors are aria-current="true" ("you are inside this"). Each row
 * scrolls sideways on phones, without a visible scrollbar, and wraps
 * from sm up.
 */
export function CategoryPills({
  tree,
  currentPath = [],
  className,
}: CategoryPillsProps) {
  if (tree.length === 0) return null;
  const current = key(currentPath);
  const rows = categoryRows(tree, currentPath);

  const currentness = (path: readonly string[]) => {
    const k = key(path);
    if (k === current) return "page" as const;
    return current.startsWith(`${k}/`) ? ("true" as const) : undefined;
  };

  return (
    <nav aria-label="Categories" className={cn("space-y-1", className)}>
      {rows.map((row, index) => (
        <ul
          key={row.label}
          role="list"
          aria-label={index === 0 ? undefined : row.label}
          // Bleed to the screen edge on phones so pills scroll under the gutter.
          className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {index === 0 && (
            <PillLink
              href={routes.shop}
              current={current === "" ? "page" : undefined}
            >
              All
            </PillLink>
          )}
          {row.items.map((item) => (
            <PillLink
              key={key(item.path)}
              href={routes.category(item.path)}
              current={currentness(item.path)}
            >
              {item.name}
            </PillLink>
          ))}
        </ul>
      ))}
    </nav>
  );
}

function PillLink({
  href,
  current,
  children,
}: {
  href: string;
  current: "page" | "true" | undefined;
  children: string;
}) {
  return (
    <li className="shrink-0">
      <Link
        href={href}
        aria-current={current}
        className={pillClassName({
          interactive: true,
          active: current === "page",
          // Inside this category: outlined in maroon, not filled.
          className: current === "true" ? "border-(--heading)" : undefined,
        })}
      >
        {children}
      </Link>
    </li>
  );
}
