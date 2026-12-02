import { archPath } from "@/components/brand/arch-path";
import { brandColors } from "@/config/brand-assets";

/** Open Graph / Twitter large card size. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

const { width: W, height: H } = SHARE_IMAGE_SIZE;
/** The gold frame's inset from the edge, and the content's inset from it. */
const FRAME = 28;
const PAD = 56;
/** The photo arch: 4:5, filling the frame's height less padding. */
const ARCH_H = H - 2 * (FRAME + 36);
const ARCH_W = Math.round((ARCH_H * 4) / 5);
/** The wordmark's viewBox ratio (logoAssets.word: 674.5 × 398.5). */
const WORDMARK_RATIO = 674.5 / 398.5;

export type ShareCardProps = {
  /** Product, category or collection name; Playfair. */
  title: string;
  /** Price, "Price on request" or a short line; Cormorant. */
  line: string | null;
  /** A data: URI of the photo (JPEG/PNG), or null for a text-only card. */
  photo: string | null;
  /** A data: URI of the maroon wordmark SVG. */
  wordmark: string;
};

const titleSize = (title: string) =>
  title.length <= 22 ? 64 : title.length <= 36 ? 54 : 46;

/**
 * The share image: cream ground, a hairline gold frame, the photo cropped to
 * the mehrab arch with a gold rule along it, then the wordmark, the name and
 * the price. Without a photo the text sits centred. Satori layout: flexbox
 * and inline styles only; colours from the brand registry.
 */
export function ShareCard({ title, line, photo, wordmark }: ShareCardProps) {
  const arch = archPath(ARCH_W, ARCH_H);
  const text = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: photo ? "flex-start" : "center",
        textAlign: photo ? "left" : "center",
        flex: 1,
        minWidth: 0,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- satori, not the DOM */}
      <img
        src={wordmark}
        alt=""
        width={photo ? 200 : 260}
        height={Math.round((photo ? 200 : 260) / WORDMARK_RATIO)}
      />
      <div
        style={{
          width: 96,
          height: 2,
          backgroundColor: brandColors.gold,
          marginTop: 28,
          marginBottom: 28,
        }}
      />
      <div
        style={{
          fontFamily: "Playfair Display",
          fontWeight: 700,
          fontSize: titleSize(title),
          lineHeight: 1.15,
          color: brandColors.maroon,
          maxWidth: photo ? 560 : 900,
        }}
      >
        {title}
      </div>
      {line && (
        <div
          style={{
            fontFamily: "Cormorant Garamond",
            fontWeight: 500,
            fontSize: 40,
            lineHeight: 1.3,
            color: brandColors.plum,
            marginTop: 20,
            maxWidth: photo ? 560 : 900,
          }}
        >
          {line}
        </div>
      )}
    </div>
  );

  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        backgroundColor: brandColors.cream,
        padding: FRAME,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: PAD,
          padding: `0 ${PAD}px`,
          border: `2px solid ${brandColors.gold}`,
        }}
      >
        {photo && (
          <div
            style={{
              display: "flex",
              position: "relative",
              width: ARCH_W,
              height: ARCH_H,
              flexShrink: 0,
              backgroundColor: brandColors.blush,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- satori, not the DOM */}
            <img
              src={photo}
              alt=""
              width={ARCH_W}
              height={ARCH_H}
              style={{ objectFit: "cover" }}
            />
            {/* Cream everywhere outside the arch, then the gold rule on it. */}
            <svg
              width={ARCH_W}
              height={ARCH_H}
              viewBox={`0 0 ${ARCH_W} ${ARCH_H}`}
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <path
                d={`M-2 -2H${ARCH_W + 2}V${ARCH_H + 2}H-2Z${arch}`}
                fill={brandColors.cream}
                fillRule="evenodd"
              />
              <path
                d={arch}
                fill="none"
                stroke={brandColors.gold}
                strokeWidth={2}
              />
            </svg>
          </div>
        )}
        {text}
      </div>
    </div>
  );
}
