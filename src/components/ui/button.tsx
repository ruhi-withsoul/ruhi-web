import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { NEW_TAB } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";

const variants = {
  // Maroon on light grounds, cream on dark: --btn-* is set per Section tone.
  primary: "bg-(--btn-bg) text-(--btn-fg) hover:bg-(--btn-bg)/90",
  secondary:
    "border border-(--heading) text-(--heading) hover:bg-(--heading)/10",
} as const;

export type ButtonVariant = keyof typeof variants;

type SiteLinkButtonProps = ComponentPropsWithoutRef<typeof Link> & {
  variant?: ButtonVariant;
  newTab?: false;
};

type NewTabButtonProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  variant?: ButtonVariant;
  href: string;
  /** Another site, opened in a new tab (a plain <a>, not next/link). */
  newTab: true;
};

type NativeButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: ButtonVariant;
  href?: undefined;
  newTab?: undefined;
};

export type ButtonProps =
  SiteLinkButtonProps | NewTabButtonProps | NativeButtonProps;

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
 * A link that looks like a button when given `href` (next/link, or a plain
 * <a> in a new tab with `newTab`), otherwise a `<button>` (type="button"
 * unless set).
 */
export function Button(props: ButtonProps) {
  if (props.newTab) {
    const { variant, className, newTab, ...rest } = props;
    return (
      <a
        className={buttonClassName(variant, className)}
        {...NEW_TAB}
        {...rest}
      />
    );
  }
  if (props.href !== undefined) {
    const { variant, className, newTab, ...rest } = props;
    return <Link className={buttonClassName(variant, className)} {...rest} />;
  }
  const { variant, className, type = "button", newTab, ...rest } = props;
  return (
    <button
      type={type}
      className={buttonClassName(variant, className)}
      {...rest}
    />
  );
}
