# Ruhi — website

Storefront for **Ruhi** ("of the soul"). Tagline: **Crafted with Soul**.
Starts with thank-you pouches, gift boxes and wedding favours, filled with what the customer chooses.
Will grow into clothing, accessories and jewellery, so nothing structural may assume "gifts only".
Delivery: across Kerala (the customer types their town). Orders: cart → WhatsApp (Business account). Payments come later.

Stack: Next.js (App Router) · TypeScript (strict) · Tailwind CSS · Contentful · Motion · pnpm · Vercel.

---

## 1. Brand rules (current, still evolving)

The brand is not finished: Nithin may change the designs. What follows is how it is now. Use it
exactly in everyday work, and don't introduce a new colour, font, logo treatment or tone on your own
initiative. When Nithin asks for a design change, make it, and update this section, the tokens and
the tests in the same change.

### Colours — the only colours allowed
| Token | Hex | Use |
|---|---|---|
| `maroon` | `#722132` | Primary. Logo, headings, solid buttons, dark sections |
| `gold` | `#CC9B60` | Accent. Lotus, hairline rules, sparkles. Decorative on light grounds |
| `cream` | `#FEF7E7` | Main background; text on maroon/plum |
| `blush` | `#F3DCCB` | Soft panels, product image frames |
| `plum` | `#4A1421` | Body text on light; dark grounds |

- Gold TEXT only on maroon or plum. Never gold text on cream/blush (2.3:1 contrast).
- On maroon, gold text is large only (headings, display; 4.26:1). Small labels, eyebrows and
  pills on maroon are cream. On plum, small gold text is fine.
- Pick colours through section tones (`<Section tone>` → `--fg`, `--heading`, `--accent-text`,
  `--accent-large`, `--rule`, `--btn-*`, `--focus` in `globals.css`), not hand-picked pairs.
  `section-tones.test.ts` checks every pair's WCAG contrast.
- Body text: plum on cream. Headings: maroon on cream, cream on maroon.
- Balance: ~60% cream/blush, ~30% maroon, ~10% gold.
- No hex values in components. Use the Tailwind tokens only. No `black`, `white`, `gray-*`.
- No shadows. No gradients. Corners ~12px (`rounded-brand`). Hairline (1px) gold rules.
- Tailwind's defaults are removed in `globals.css`: the colour palette, font sizes, radii and
  shadow scales. Only brand tokens exist (`text-body`, `text-h1`…, `rounded-brand`), so
  `text-lg`, `rounded-md`, `shadow-*` or `bg-white` simply do not compile to anything.
- Guardrail: `pnpm check:brand` (runs in CI) fails on hex colours outside `globals.css` and
  `config/brand-assets.ts`, and on any shadow or gradient utility in `src/`.

### Type
- Headings: **Playfair Display**, weight 700–800, maroon.
- Body: **Cormorant Garamond**, weight 500, plum. Minimum 18px body on mobile (Cormorant runs small).
- Small labels / eyebrows: Cormorant, UPPERCASE, wide tracking (~0.2em).
- Buttons, the main navigation, pills and "View all": Cormorant semibold, sentence case.
- Choosing one of a list: `<Select>`; a date: `<DatePicker>`. Never the browser's own. Sold out: the photo in greyscale under
  `<SoldOutOverlay>`.
- Load both via `next/font/google` (self-hosted at build, no layout shift).

### Logo (files in `public/brand/logos/`, outlined SVGs — no font needed)
Plain Playfair letters; a gold lotus petal is the dot of the "i" and sits in the bowl of the
monogram's R. `scripts/generate-logos.mjs` draws every file, plus `icon.svg` and `apple-icon.png`.
To change the logo, edit the script, run it and copy the printed sizes into `brand-assets.ts`
(and the wordmark's ratio into `--header-height` in `globals.css`).

| File | Use |
|---|---|
| `ruhi-full-{maroon,cream}.svg` | Full logo. Hero, footer, About — wherever there is room |
| `ruhi-word-{maroon,cream}.svg` | Wordmark. Header and other narrow spaces |
| `ruhi-mono-{maroon,cream}.svg` | Monogram. Favicon, small marks, anything under 80px wide |
| `ruhi-mark-badge{,-light}.svg` | Round badge. Seals, stamps, decorative marks |

- maroon version on cream/blush; cream version on maroon/plum.
- Clear space around the logo = half the height of the "u". Values, in each SVG's own units
  (`config/brand-assets.ts`): full, word and mono 108.4, badge 71.5. Use
  `<Logo clearSpace />` rather than hand padding.
- Min width 80px on screen; below that use the monogram. In the header it is fluid
  (`--header-logo`): 88px on phones, 120px on laptops, larger with the layout above 1440px.
- Never stretch, rotate, recolour, add effects, hand-edit the SVG paths, or retype the name in a font.
- Always render through the `<Logo variant tone />` component.

### Motifs
Pointed arch (mehrab) frames, a faint tiled arch pattern, gold lotus, four-point gold sparkle.
Use sparingly — one motif per section is plenty.
Illustration: flat shapes in the five brand colours, instead of hero and story photos on the home page
and Our Story (`illustrated-pages.ts`), and wherever those sections have no photo. Home:
`<PouchIllustration>`, `<DawnLotus>`. Elsewhere: `<GiftBoxIllustration>`, `<HandTied>`. Contact: `<EnvelopeIllustration>`. Page
openings (`<FirstScreen>`) are an
arch, story pictures are round. Collection tiles are maroon/plum panels with a `<Botanical>` plant,
chosen by position so new collections need no code. Shop, category and collection pages open with the
same band and plant (`<ListingHeader>`); a collection's matches its tile. WhatsApp bands on dark tones
grow plants from their floor. Short messages get a round picture (`<RoundScene>`): `<EmptyPouch>` when
empty, `<OpenDoorway>` for not found, `<SpilledPouch>` for errors, else `<RoundBotanical>`.
Share images use `assets/illustrations/`, saved from the styleguide by `scripts/generate-share-art.mjs`:
run it after changing the pouch or a plant. Flowers open once in view and a little on hover
(`<Bloom>`).

### Voice
Warm, refined, sincere. Quietly Indian, never loud. Short sentences. Say "thank you" plainly.
Keep site-wide copy general: "filled as you choose", "the things you choose", not a fixed
list of items (hero, story, categories, SEO, delivery). Product pages name what is inside, and vary
the examples from product to product. No hype words. At most one exclamation mark per page.
Words we use: soul · crafted · made with care · thoughtful · for you.
Navigation and headlines must not say "gift shop" or read as gifts-only
(e.g. nav = Shop · Collections · Our Story · Contact).

---

## 2. UX and motion
- Mobile-first. Design at 375px, then scale up. Tap targets ≥ 44px.
- Modern, clean, minimal. Generous whitespace. Let product photos carry the page.
- Motion: subtle fades/rises, 200–400ms, ease-out. No parallax, no autoplaying carousels,
  no scroll-jacking. Respect `prefers-reduced-motion` (disable non-essential motion).
- Accessibility: WCAG 2.2 AA, semantic HTML, visible focus ring, alt text from CMS.
  Focus ring is 2px maroon on cream/blush and 2px gold on maroon/plum (the tone's `--focus`).
- Performance budget: LCP < 2.5s on 4G mobile, CLS < 0.1. Use `next/image` everywhere.
- Loading: no route `loading.tsx`. Pages are static (`'use cache'`), and a route loader makes every
  page paint its fallback first, then swap. Waits inside the browser get `<Skeleton>` (known shape,
  e.g. the bag) or `<LotusLoader>` (unknown), wrapped in `<LoadingStatus>` for screen readers.

---

## 3. Architecture

```
src/
  app/                  routes only; thin pages that call lib/ and render components
  components/
    ui/                 primitives: Button, Container, Heading, Eyebrow, Price, ...
    brand/              Logo, Lotus, Sparkle, ArchFrame, GoldRule, ArchPattern
    layout/             Header, Footer, MobileNav
    sections/           one renderer per CMS section type + SectionRenderer map
    product/            ProductCard, ProductGallery, ...
  features/
    cart/               cart store, hooks, CartDrawer
    checkout/           CheckoutProvider interface + providers (whatsapp now, razorpay later)
  lib/
    cms/                the ONLY place that knows about Contentful
      types.ts          domain types (Product, Category, Collection, Page, Section, SiteSettings)
      tags.ts           cache tags
      contentful/       fetch client, zod mappers (raw entry -> domain type), webhook -> tags,
                        next/image loader for the Images API
      index.ts          public API: getProducts(), getProductBySlug(), getPage(), ...
    routes.ts           the URL scheme (/products/<slug>, /shop/<category path>, ...)
    format.ts           formatPrice (paise -> "₹1,250"), etc.
  config/
    site.ts             static site config
    env.ts              zod-validated env vars (fail fast at build)
    patterns.ts         slug / WhatsApp / link regexes shared by env, CMS model and mappers
scripts/contentful/     content model as code (migrations/NNNN-*.ts), cms:migrate, cms:seed
```

Key rules:
- **CMS boundary:** components and routes import from `@/lib/cms` only, never the Contentful SDK.
  Swapping CMS later must touch only `lib/cms/contentful/`.
- **Checkout boundary:** UI calls `checkout.submit(cart, customer)`. WhatsApp is one provider.
  Payments will be another. No WhatsApp logic inside UI components.
- **Money:** integers in paise. Format only at the edge with `Intl.NumberFormat('en-IN')`.
- **Categories are data, not code.** Adding "Clothing › Women" in Contentful must need zero code changes.
- Server Components by default. `'use client'` only for interactive leaves (cart, drawers, galleries).
- Fetch with Next.js caching + tag-based revalidation (Contentful webhook → revalidate route).
  Every `lib/cms` read is `'use cache'` + `cacheTag`; one request per read (use `include`
  depth), never a fetch per card: the Contentful Free plan caps monthly API calls.
- **Content model changes** go in a new `scripts/contentful/migrations/NNNN-*.ts` (never edit
  one that has run), with help text on every field, then update the mapper. Tests check the
  model, the mappers and the seed agree.
- `CONTENTFUL_MANAGEMENT_TOKEN` is for local scripts only; app code never reads it.

---

## 4. Code standards
- TypeScript strict. No `any`, no non-null `!` without a comment explaining why.
- DRY: extract on the second repeat, not the first guess. Prefer small composable components.
- Validate external data (env, CMS responses) with zod at the boundary; trust types inside.
- Named exports. One component per file. File names kebab-case, components PascalCase.
- Comments: short, explain *why*, not *what*. JSDoc on exported lib functions.
- Tailwind: tokens only; use `cn()` (clsx + tailwind-merge) for conditional classes.
- No new dependency without saying why in the PR description.
- Tests: Vitest for lib/ logic (formatters, mappers, cart, WhatsApp message builder);
  Playwright smoke test for the main flows once pages exist.

### Git
- `main` is production (Vercel). Work on `feat/<phase>-<name>` branches, PR into main.
- Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`).
- Before every commit: `pnpm lint && pnpm check:brand && pnpm typecheck && pnpm test` must pass.

---

## 5. Commands
```
pnpm dev          # local dev
pnpm build        # production build
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
pnpm test         # vitest
pnpm format       # prettier --write
```

## 6. Environment
See `.env.example`. Never commit `.env.local`. Secrets only via Vercel env settings.

## 7. Working with Nithin
- Work in small steps. Explain the reasoning for each decision briefly.
- When there is a real choice, give 2–3 options with trade-offs and a recommendation.
- If something is unclear, ask before building.
- Never change brand tokens, logos, fonts or voice rules unless Nithin asks for it.
