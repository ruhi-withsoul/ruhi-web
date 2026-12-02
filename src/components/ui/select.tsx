"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils/cn";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  /** How far to indent it, for options inside other options. */
  depth?: number;
};

type SelectProps<T extends string> = {
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Which edge of the button the list lines up with from sm up. */
  align?: "start" | "end";
  className?: string;
};

/** Typing pauses longer than this start a new search. */
const TYPEAHEAD_MS = 500;

/**
 * A select in the brand's look: a button and a list of options (the ARIA
 * "select-only combobox" pattern). Focus stays on the button; arrow keys,
 * Home, End and typing move between options, Enter or Space picks, and Esc,
 * Tab or a press outside closes. Controlled.
 */
export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
  align = "start",
  className,
}: SelectProps<T>) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [active, setActive] = useState(selected);
  const optionId = (index: number) => `${id}-option-${index}`;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Keep the active option in view when the list scrolls.
  useEffect(() => {
    if (!open) return;
    list.current?.children[active]?.scrollIntoView?.({ block: "nearest" });
  }, [open, active]);

  function show(index = selected) {
    setActive(index);
    setOpen(true);
  }

  function pick(index: number) {
    setOpen(false);
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
  }

  /** The next option that starts with what has just been typed. */
  function search(key: string, time: number) {
    const fresh = time - typed.current.at > TYPEAHEAD_MS;
    const text = (fresh ? "" : typed.current.text) + key.toLowerCase();
    typed.current = { text, at: time };
    const from = open ? active : selected;
    // A fresh letter moves on; more letters may keep the current match.
    const start = from + (text.length === 1 ? 1 : 0);
    for (let i = 0; i < options.length; i++) {
      const index = (start + i) % options.length;
      if (options[index]?.label.toLowerCase().startsWith(text)) {
        show(index);
        return;
      }
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    const last = options.length - 1;
    const typing = event.timeStamp - typed.current.at <= TYPEAHEAD_MS;
    if (event.ctrlKey || event.metaKey || (event.altKey && key.length === 1))
      return;

    if (key === "Escape") {
      if (!open) return;
      setOpen(false);
    } else if (key === "Tab") {
      setOpen(false);
      return;
    } else if (key === "Enter" || (key === " " && !typing)) {
      if (open) pick(active);
      else show();
    } else if (key === "ArrowDown") {
      if (open) setActive(Math.min(last, active + 1));
      else show();
    } else if (key === "ArrowUp") {
      if (open) setActive(Math.max(0, active - 1));
      else show();
    } else if (key === "Home") show(0);
    else if (key === "End") show(last);
    else if (key.length === 1) search(key, event.timeStamp);
    else return;
    event.preventDefault();
  }

  return (
    <div ref={root} className={cn("min-w-0", className)}>
      <span
        id={`${id}-label`}
        className="block font-body text-label font-semibold tracking-label text-(--accent-text) uppercase"
      >
        {label}
      </span>
      <div className="relative mt-2">
        <button
          type="button"
          role="combobox"
          aria-labelledby={`${id}-label`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? optionId(active) : undefined}
          onClick={(event) => {
            // Safari doesn't focus buttons on click; the keys need it.
            event.currentTarget.focus();
            if (open) setOpen(false);
            else show();
          }}
          onKeyDown={onKeyDown}
          className={cn(
            "flex min-h-11 w-full items-center justify-between gap-3 rounded-brand border border-(--heading) bg-(--bg) px-4 py-2 text-left",
            "font-body text-small font-semibold text-(--fg)",
            "transition-colors duration-(--duration-fast) ease-brand hover:bg-(--heading)/5",
          )}
        >
          <span className="truncate">{options[selected]?.label}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-(--heading) transition-transform duration-(--duration-fast) ease-brand",
              open && "rotate-180",
            )}
          />
        </button>
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          hidden={!open}
          className={cn(
            "absolute top-full z-30 mt-2 max-h-80 w-max max-w-[calc(100vw-2rem)] min-w-full overflow-y-auto overscroll-contain rounded-brand border border-(--rule) bg-(--bg) p-2",
            "transition-opacity duration-(--duration-fast) ease-brand starting:opacity-0",
            align === "end" ? "right-0" : "left-0",
          )}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selected}
              // Keep focus on the button.
              onPointerDown={(event) => event.preventDefault()}
              onPointerMove={() => setActive(index)}
              onClick={() => pick(index)}
              style={{ paddingLeft: `${1 + (option.depth ?? 0) * 1.25}rem` }}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-between gap-6 rounded-brand py-2 pr-3 font-body text-small text-(--fg)",
                index === active && "bg-(--heading)/10",
                index === selected ? "font-bold" : "font-medium",
              )}
            >
              {option.label}
              <Check
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 text-(--heading)",
                  index !== selected && "invisible",
                )}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
