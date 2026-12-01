import { Cormorant_Garamond, Playfair_Display } from "next/font/google";

/** Headings. Self-hosted at build; exposed as --font-playfair. */
export const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
  variable: "--font-playfair",
});

/** Body, labels and eyebrows. Exposed as --font-cormorant. */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-cormorant",
});

/** Class names that define both font variables; apply on <html>. */
export const fontVariables = `${playfair.variable} ${cormorant.variable}`;
