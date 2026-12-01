import { describe, expect, it } from "vitest";
import { contentfulImageLoader } from "./image-loader";

const src = "https://images.ctfassets.net/space/asset/hash/pouch.png";

describe("contentfulImageLoader", () => {
  it("adds width, quality and WebP for Contentful images", () => {
    expect(contentfulImageLoader({ src, width: 640, quality: 80 })).toBe(
      `${src}?w=640&q=80&fm=webp`,
    );
  });

  it("defaults quality to 75", () => {
    expect(contentfulImageLoader({ src, width: 1080 })).toBe(
      `${src}?w=1080&q=75&fm=webp`,
    );
  });

  it("keeps a format already on the URL (AVIF opt-in)", () => {
    expect(contentfulImageLoader({ src: `${src}?fm=avif`, width: 384 })).toBe(
      `${src}?fm=avif&w=384&q=75`,
    );
  });

  it("caps width at the Images API maximum", () => {
    expect(contentfulImageLoader({ src, width: 5000 })).toContain("w=4000");
  });

  it("passes through local paths, other hosts and SVGs", () => {
    expect(contentfulImageLoader({ src: "/brand/logo.png", width: 640 })).toBe(
      "/brand/logo.png",
    );
    expect(
      contentfulImageLoader({ src: "https://example.com/a.png", width: 640 }),
    ).toBe("https://example.com/a.png");
    const svg = "https://images.ctfassets.net/space/asset/hash/lotus.svg";
    expect(contentfulImageLoader({ src: svg, width: 640 })).toBe(svg);
  });
});
