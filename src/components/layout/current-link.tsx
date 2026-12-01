"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentPropsWithoutRef } from "react";

type CurrentLinkProps = ComponentPropsWithoutRef<typeof Link> & {
  href: string;
};

/** A site link that marks itself aria-current="page" on its own page. */
export function CurrentLink({ href, ...props }: CurrentLinkProps) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      {...props}
    />
  );
}
