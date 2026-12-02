"use client";

import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import {
  addDays,
  addMonths,
  formatDay,
  formatLongDate,
  formatMonth,
  monthWeeks,
  weekday,
} from "@/lib/dates";
import { cn } from "@/lib/utils/cn";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

type DatePickerProps = {
  id: string;
  /** The visible label's id. */
  labelId: string;
  /** YYYY-MM-DD, or "" when nothing is chosen. */
  value: string;
  /** The first and last days that can be chosen. */
  min: string;
  max: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
};

/**
 * A date field with a calendar (the ARIA date picker pattern). Opening moves
 * focus to the chosen or first possible day; arrows move by day and week,
 * Home and End within the week, Page Up and Page Down by month. Enter
 * chooses, and Esc or a press outside closes. Keys stay between the first
 * and last days; others show faintly and can't be chosen. Dates are plain strings, so no time zone
 * can shift them.
 */
export function DatePicker({
  id,
  labelId,
  value,
  min,
  max,
  onChange,
  invalid,
  describedBy,
  className,
}: DatePickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // The day the keyboard is on; its month is the one shown.
  const [day, setDay] = useState(value || min);
  // Month buttons keep focus where it is; keys move it to the day.
  const [focusDay, setFocusDay] = useState(false);
  const dialogId = `${id}-calendar`;

  const clamp = (date: string) => (date < min ? min : date > max ? max : date);
  const allowed = (date: string) => date >= min && date <= max;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    dialog.current?.scrollIntoView?.({ block: "nearest" });
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || !focusDay) return;
    dialog.current
      ?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)
      ?.focus();
  }, [open, focusDay, day]);

  function show() {
    setDay(clamp(value || min));
    setFocusDay(true);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  function pick(date: string) {
    if (!allowed(date)) return;
    onChange(date);
    close();
  }

  function moveTo(date: string, focus: boolean) {
    setFocusDay(focus);
    setDay(clamp(date));
  }

  function onGridKeyDown(event: KeyboardEvent) {
    const moves: Record<string, string> = {
      ArrowLeft: addDays(day, -1),
      ArrowRight: addDays(day, 1),
      ArrowUp: addDays(day, -7),
      ArrowDown: addDays(day, 7),
      Home: addDays(day, -weekday(day)),
      End: addDays(day, 6 - weekday(day)),
      PageUp: addMonths(day, -1),
      PageDown: addMonths(day, 1),
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    moveTo(next, true);
  }

  const month = day.slice(0, 7);

  return (
    <div
      ref={root}
      className={cn("relative", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        close();
      }}
      onBlur={(event) => {
        // Tabbing out closes it; a press on a blank part keeps it open.
        const next = event.relatedTarget;
        if (next && !root.current?.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={button}
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : show())}
        className={cn(
          "flex min-h-11 w-full items-center justify-between gap-3 rounded-brand border border-(--heading) bg-transparent px-4 py-2 text-left",
          "font-body text-body text-(--fg) aria-invalid:border-2",
        )}
      >
        {value ? formatLongDate(value) : "Choose a date"}
        <Calendar
          aria-hidden="true"
          className="size-5 shrink-0 text-(--heading)"
        />
      </button>

      <div
        ref={dialog}
        id={dialogId}
        role="dialog"
        aria-label="Choose a date"
        hidden={!open}
        className="absolute top-full left-0 z-30 mt-2 w-full max-w-88 min-w-70 rounded-brand border border-(--rule) bg-(--bg) p-2 transition-opacity duration-(--duration-fast) ease-brand sm:w-88 starting:opacity-0"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Previous month"
            aria-disabled={month <= min.slice(0, 7) || undefined}
            onClick={() => moveTo(addMonths(day, -1), false)}
            className={iconButtonClassName("aria-disabled:opacity-40")}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <p
            aria-live="polite"
            className="font-display text-h4 font-bold text-(--heading)"
          >
            {formatMonth(day)}
          </p>
          <button
            type="button"
            aria-label="Next month"
            aria-disabled={month >= max.slice(0, 7) || undefined}
            onClick={() => moveTo(addMonths(day, 1), false)}
            className={iconButtonClassName("aria-disabled:opacity-40")}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
        <table
          role="grid"
          aria-label={formatMonth(day)}
          onKeyDown={onGridKeyDown}
          className="w-full table-fixed"
        >
          <thead>
            <tr>
              {WEEKDAYS.map((name) => (
                <th
                  key={name}
                  scope="col"
                  className="py-2 text-center text-small font-semibold text-(--heading)"
                >
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthWeeks(day).map((week) => (
              <tr key={week.find(Boolean)}>
                {week.map((date, index) => (
                  <td
                    key={date ?? index}
                    aria-selected={date ? date === value : undefined}
                    className="p-0"
                  >
                    {date && (
                      <button
                        type="button"
                        data-day={date}
                        tabIndex={date === day ? 0 : -1}
                        aria-label={formatDay(date)}
                        aria-disabled={!allowed(date) || undefined}
                        onClick={() => pick(date)}
                        className={cn(
                          "flex h-11 w-full items-center justify-center rounded-brand text-small tabular-nums",
                          date === value
                            ? "bg-(--btn-bg) font-bold text-(--btn-fg)"
                            : "font-medium text-(--fg)",
                          allowed(date)
                            ? date !== value && "hover:bg-(--heading)/10"
                            : "cursor-not-allowed opacity-40",
                        )}
                      >
                        {Number(date.slice(8))}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
