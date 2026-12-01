import {
  LOGO_MIN_WIDTH,
  logoAssets,
  type LogoTone,
  type LogoVariant,
} from "@/config/brand-assets";
import { cn } from "@/lib/utils/cn";

type LogoSize =
  { width: number; height?: never } | { height: number; width?: never };

export type LogoProps = LogoSize & {
  variant: LogoVariant;
  /** `maroon` on cream/blush grounds, `cream` on maroon/plum. */
  tone: LogoTone;
  /** Load eagerly with high priority (above-the-fold logos). */
  priority?: boolean;
  /** Accessible name. Defaults to "Ruhi". */
  title?: string;
  /** Pad by the brand clear space (height of the "u") on every side. */
  clearSpace?: boolean;
  className?: string;
};

/** Size of the logo artwork (excluding clear space) and its padding, in px. */
export function logoDimensions(
  variant: LogoVariant,
  size: LogoSize,
): { width: number; height: number; padding: number } {
  const asset = logoAssets[variant];
  const ratio = asset.width / asset.height;
  const width = size.width ?? (size.height ?? 0) * ratio;
  const height = size.height ?? width / ratio;
  return {
    width: Math.round(width),
    height: Math.round(height),
    padding: Math.round((asset.clearSpace / asset.height) * height),
  };
}

/**
 * The Ruhi logo. Always use this rather than an <img> of the files.
 *
 * Renders a plain <img> of the outlined SVG: no next/image (SVGs gain nothing
 * from the optimiser) and no inlining (the files stay byte-identical to the
 * brand kit). width/height are set from the viewBox so there is no layout
 * shift. Pass exactly one of `width` or `height`.
 */
export function Logo({
  variant,
  tone,
  priority = false,
  title = "Ruhi",
  clearSpace = false,
  className,
  ...size
}: LogoProps) {
  const { width, height, padding } = logoDimensions(variant, size);

  if (
    process.env.NODE_ENV !== "production" &&
    (variant === "full" || variant === "word") &&
    width < LOGO_MIN_WIDTH
  ) {
    console.warn(
      `<Logo variant="${variant}"> is ${width}px wide; the brand minimum is ${LOGO_MIN_WIDTH}px. Use variant="mono" below that.`,
    );
  }

  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- see JSDoc: brand SVGs are served as-is.
    <img
      src={logoAssets[variant].src[tone]}
      width={width}
      height={height}
      alt={title}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("block h-auto max-w-full", !clearSpace && className)}
    />
  );

  if (!clearSpace) return img;

  return (
    <span
      className={cn("inline-block max-w-full", className)}
      style={{ padding }}
    >
      {img}
    </span>
  );
}
