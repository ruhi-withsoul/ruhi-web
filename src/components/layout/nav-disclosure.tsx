"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import type { NavItem } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { NavLink, navLinkClassName } from "./nav-link";

/**
 * A menu item with sub-links (disclosure pattern): the label stays a link,
 * and a separate button with aria-expanded shows the list. Closes on Esc
 * (focus returns to the button), on a click or focus outside, and when a
 * sub-link is chosen.
 */
export function NavDisclosure({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      setOpen(false);
      button.current?.focus();
    }
  };

  return (
    <div
      ref={root}
      className="relative flex items-center"
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        // Tabbing out of the whole item closes it.
        if (!root.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <NavLink link={item} className={navLinkClassName} />
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${item.label} categories`}
        onClick={() => setOpen((value) => !value)}
        className={iconButtonClassName("-ml-1")}
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform duration-(--duration-fast) ease-brand",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full left-0 z-10 mt-1 min-w-60 rounded-brand border border-(--rule) bg-(--bg) p-2"
      >
        <ul>
          {item.children.map((child) => (
            <li key={child.href}>
              <NavLink
                link={child}
                onClick={() => setOpen(false)}
                className={cn(navLinkClassName, "flex w-full px-4")}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
