# Brand rules

Current, still evolving. Follow exactly; don't add a colour, font, logo treatment or tone on your own.
When Nithin asks for a design change, update this file, the tokens and the tests together.

## Colour

| Token    | Hex       | Use                                                   |
| -------- | --------- | ----------------------------------------------------- |
| `maroon` | `#722132` | Primary: logo, headings, solid buttons, dark sections |
| `gold`   | `#CC9B60` | Accent: lotus, hairline rules, sparkles               |
| `cream`  | `#FEF7E7` | Main background; text on maroon/plum                  |
| `blush`  | `#F3DCCB` | Soft panels, product image frames                     |
| `plum`   | `#4A1421` | Body text on light; dark grounds                      |

- Pick colours through `<Section tone>` (`--fg --heading --accent-text --accent-large --rule
--btn-* --focus` in `globals.css`), not hand-picked pairs. `section-tones.test.ts` checks contrast.
- Gold text only on maroon/plum, never on cream/blush. On maroon, gold text is large only; small
  labels there are cream. Small gold text on plum is fine.
- Body: plum on cream. Headings: maroon on cream, cream on maroon.
- Balance ~60% cream/blush · 30% maroon · 10% gold. Corners `rounded-brand` (~12px). 1px gold rules.
- Hex lives only in `globals.css` and `config/brand-assets.ts`; `pnpm check:brand` enforces it.

## Type

- Headings: Playfair Display 700–800, maroon. Body: Cormorant Garamond 500, plum, ≥ 18px on mobile.
- Eyebrows/labels: Cormorant UPPERCASE, tracking ~0.2em. Buttons, nav, pills, "View all":
  Cormorant semibold, sentence case. Fonts via `next/font/google`.
- Use the type tokens (`text-body`, `text-h1`…), never Tailwind sizes.

## Components to reuse (never the browser's own)

List choice `<Select>` · date `<DatePicker>` · sold out: greyscale photo under `<SoldOutOverlay>` ·
known-shape wait `<Skeleton>` · unknown wait `<LotusLoader>` · both inside `<LoadingStatus>`.
Between a click and the next page: `<NavigationLoader>` (once, in the root layout; gold bar, then
the lotus). Navigations in code call `startNavigation(href)` before `router.push`.

- Buttons: `<Button>` (`href` for links, `newTab` for other sites); WhatsApp: `<WhatsAppButton>`.
- Text styles off-element: `eyebrowClassName`, `headingClassName(size)`, `buttonClassName()`.
- Band spacing: `<Section space="page | end | after-header">`. Short messages: `<MessageBody>` /
  `<PageMessage>`. Modal sheets: `useModalDialog` + `sheetClassName()`.

## Logo

Files in `public/brand/logos/` (outlined SVG), drawn by `scripts/generate-logos.mjs`. Always render
through `<Logo variant tone />`; use `<Logo clearSpace />` instead of hand padding.

| Variant | Use                                        |
| ------- | ------------------------------------------ |
| `full`  | Hero, footer, About — where there is room  |
| `word`  | Header and narrow spaces                   |
| `mono`  | Favicon, small marks, anything < 80px wide |
| `badge` | Seals, stamps, decorative marks            |

- Maroon version on cream/blush; cream version on maroon/plum. Min width 80px, else monogram.
- Header size is fluid via `--header-logo`.
- Never stretch, rotate, recolour, add effects, hand-edit paths, or retype the name.
- To change the logo: edit the script, run it, copy printed sizes into `brand-assets.ts` and the
  wordmark ratio into `--header-height`.

## Motifs and illustration

One motif per section: mehrab arch, faint arch pattern, gold lotus, four-point sparkle.
Flat shapes in the five colours replace photos on Home and Our Story (`illustrated-pages.ts`).

- Home: `<PouchIllustration>`, `<DawnLotus>`. Elsewhere: `<GiftBoxIllustration>`, `<HandTied>`.
  Contact: `<EnvelopeIllustration>`.
- Page openings (`<FirstScreen>`) are arches; story pictures are round.
- Collection tiles: maroon/plum panels with a `<Botanical>` chosen by position (no code per
  collection). Listing pages open with `<ListingHeader>`, matching the tile.
- Short messages: `<RoundScene>` — `<EmptyPouch>` empty, `<OpenDoorway>` not found,
  `<SpilledPouch>` error, else `<RoundBotanical>`.
- Flowers open in view and on hover via `<Bloom>`.
- Share images come from `assets/illustrations/`; rerun `scripts/generate-share-art.mjs` after
  changing the pouch or a plant.

## Voice

Warm, refined, sincere. Quietly Indian. Short sentences. Say "thank you" plainly.

- Words: soul · crafted · made with care · thoughtful · for you. No hype; ≤ 1 exclamation per page.
- Site-wide copy stays general ("filled as you choose"). Product pages name what's inside and vary
  examples between products.
- Never "gift shop" or gifts-only wording in nav/headlines. Nav: Shop · Collections · Weddings · Our Story · Contact.

## Motion and performance

Subtle fades/rises, 200–400ms ease-out. No parallax, autoplay carousels or scroll-jacking.
Focus ring 2px `--focus` (maroon on light, gold on dark). LCP < 2.5s on 4G, CLS < 0.1.
