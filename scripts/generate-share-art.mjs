// Saves the illustrations on the styleguide ([data-art]) as flat SVG files in
// assets/illustrations, for the share images (satori can't use our CSS).
// Run it after changing an illustration, with the site running:
//
// Usage: node scripts/generate-share-art.mjs [http://localhost:3000]
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const out = new URL("../assets/illustrations/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto(`${base}/styleguide`, { waitUntil: "networkidle" });

const art = await page.evaluate(() => {
  const hex = (rgb) =>
    "#" +
    rgb
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((n) => Math.round(Number(n)).toString(16).padStart(2, "0"))
      .join("");
  const flat = (svg) => {
    const copy = svg.cloneNode(true);
    const from = svg.querySelectorAll("*");
    copy.querySelectorAll("*").forEach((node, i) => {
      const style = getComputedStyle(from[i]);
      if (node.localName !== "g") {
        for (const name of ["fill", "stroke"]) {
          node.setAttribute(
            name,
            style[name] === "none" ? "none" : hex(style[name]),
          );
        }
      }
      for (const name of ["class", "style", "pathLength"])
        node.removeAttribute(name);
    });
    return copy.innerHTML;
  };
  return [...document.querySelectorAll("[data-art]")].map((element) => {
    const layers = [...element.querySelectorAll("svg[viewBox]")].filter(
      (svg) => !svg.querySelector("clipPath") && svg.viewBox.baseVal.width > 1,
    );
    const body = layers.map(flat).join("");
    // Plants are drawn on 300 × 360; stand them on the arch's floor.
    const plant = element.dataset.art.startsWith("plant");
    const ground = hex(
      getComputedStyle(element.querySelector("[data-tone]") ?? element)
        .backgroundColor,
    );
    return {
      name: element.dataset.art,
      svg:
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">` +
        (plant
          ? `<rect width="400" height="500" fill="${ground}"/><g transform="translate(35 104) scale(1.1)">${body}</g>`
          : body) +
        `</svg>\n`,
    };
  });
});
await browser.close();

for (const { name, svg } of art) {
  writeFileSync(`${out}${name}.svg`, svg);
  console.log(name, svg.length);
}
