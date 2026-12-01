import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import type { Crumb } from "@/lib/breadcrumbs";
import { breadcrumbJsonLd } from "@/lib/metadata";

/**
 * Home › Shop › Gifting › Wedding Favours. The last crumb is the current
 * page (not a link). Also emits schema.org BreadcrumbList.
 */
export function Breadcrumbs({
  crumbs,
  className,
}: {
  crumbs: readonly Crumb[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <ol
        role="list"
        className="flex flex-wrap items-center gap-x-2 text-small"
      >
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex items-center gap-x-2">
              {last ? (
                <span aria-current="page" className="font-semibold">
                  {crumb.name}
                </span>
              ) : (
                <>
                  <Link
                    href={crumb.href}
                    // 44px tall tap target without spacing the line out.
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {crumb.name}
                  </Link>
                  <span aria-hidden="true" className="text-(--heading)">
                    ›
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
