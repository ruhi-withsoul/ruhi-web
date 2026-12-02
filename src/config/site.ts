import { env } from "./env";

/** Static site-wide config. Brand copy follows the voice rules in CLAUDE.md. */
export const siteConfig = {
  name: "Ruhi",
  tagline: "Crafted with Soul",
  description:
    "Ruhi means “of the soul”. Thoughtful things, made with care. Chocolates, cashews and flowers for the moments you want to say thank you.",
  /** Fallback when Site settings can't be read; the CMS value wins. */
  deliveryNote: "We deliver across Kochi and Thrissur.",
  /** Shown on Contact unless Site settings has its own. */
  contactEmail: "ruhi.withsoul@gmail.com",
  url: env.NEXT_PUBLIC_SITE_URL,
  locale: "en-IN",
  currency: "INR",
} as const;
