import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const variants = {
  // Maroon on light grounds, cream on dark: --btn-* is set per Section tone.
  primary: "bg-(--btn-bg) text-(--btn-fg) hover:bg-(--btn-bg)/90",
  secondary:
    "border border-(--heading) text-(--heading) hover:bg-(--heading)/10",
} as const;

type ButtonVariant = keyof typeof variants;

type LinkButtonProps = ComponentPropsWithoutRef<typeof Link> & {
  variant?: ButtonVariant;
};

type NativeButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: ButtonVariant;
  href?: undefined;
};

export type ButtonProps = LinkButtonProps | NativeButtonProps;

/** Shared look; exported so other controls (e.g. a submit in a form) can match. */
export function buttonClassName(
  variant: ButtonVariant = "primary",
  className?: string,
): string {
  return cn(
    // min-h-11 = 44px tap target.
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-brand px-6 py-2 text-center",
    "font-body text-body leading-tight font-semibold",
    "transition-colors duration-(--duration-fast) ease-brand",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    className,
  );
}

/**
 * Renders a link (`<a>` via next/link) when given `href`, otherwise a
 * `<button>` (type="button" unless set).
 */
export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant, className, ...rest } = props;
    return <Link className={buttonClassName(variant, className)} {...rest} />;
  }
  const { variant, className, type = "button", ...rest } = props;
  return (
    <button
      type={type}
      className={buttonClassName(variant, className)}
      {...rest}
    />
  );
}
