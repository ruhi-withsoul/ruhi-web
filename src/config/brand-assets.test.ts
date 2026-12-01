import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { logoAssets, logoTones, logoVariants } from "./brand-assets";

const publicDir = fileURLToPath(new URL("../../public", import.meta.url));

const entries = logoVariants.flatMap((variant) =>
  logoTones.map((tone) => ({
    variant,
    tone,
    asset: logoAssets[variant],
    src: logoAssets[variant].src[tone],
  })),
);

function readViewBox(src: string): [number, number, number, number] {
  const svg = readFileSync(`${publicDir}${src}`, "utf8");
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1];
  if (!viewBox) throw new Error(`${src} has no viewBox`);
  return viewBox.split(/\s+/).map(Number) as [number, number, number, number];
}

describe("logoAssets", () => {
  it.each(entries)(
    "$variant/$tone matches its SVG viewBox",
    ({ asset, src }) => {
      const [, , width, height] = readViewBox(src);
      expect({ width, height }).toEqual({
        width: asset.width,
        height: asset.height,
      });
    },
  );

  it("lists every file in public/brand/logos exactly once", () => {
    const onDisk = readdirSync(`${publicDir}/brand/logos`)
      .filter((file) => file.endsWith(".svg"))
      .map((file) => `/brand/logos/${file}`)
      .sort();
    const mapped = entries.map((entry) => entry.src).sort();
    expect(mapped).toEqual(onDisk);
  });

  it("has a clear space smaller than the logo itself", () => {
    for (const asset of Object.values(logoAssets)) {
      expect(asset.clearSpace).toBeGreaterThan(0);
      expect(asset.clearSpace).toBeLessThan(asset.height / 2);
    }
  });
});
