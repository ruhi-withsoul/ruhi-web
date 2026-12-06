# Ruhi — website

Storefront for **Ruhi** ("of the soul"), tagline **Crafted with Soul**. Thank-you pouches, gift
boxes and wedding favours, filled as the customer chooses; later clothing, accessories, jewellery,
so nothing may assume "gifts only". Delivery across Kerala. Orders: bag → WhatsApp. Payments later.

Stack: Next.js App Router · TypeScript strict · Tailwind v4 · Contentful · Motion · zod · pnpm · Vercel.

**Read before you work on:**

- UI, copy, colour, logo, illustration → [docs/agents/brand.md](docs/agents/brand.md)
- CMS, database, caching, routes, checkout, content model → [docs/agents/architecture.md](docs/agents/architecture.md)

## Commands

`pnpm dev` · `build` · `lint` · `typecheck` · `test` (Vitest) · `test:e2e` (Playwright) ·
`check:brand` · `format` · `cms:migrate` · `cms:seed`

Before every commit: `pnpm lint && pnpm check:brand && pnpm typecheck && pnpm test`.

## Hard rules

- **Brand:** colours only via tokens `maroon gold cream blush plum` and `<Section tone>`. No hex in
  components, no `black/white/gray-*`, no shadows, no gradients. Tailwind defaults are removed, so
  only brand tokens compile. Never change tokens, logos, fonts or voice unless Nithin asks; when asked,
  update docs/agents/brand.md, tokens and tests in the same change.
- **CMS boundary:** app code imports `@/lib/cms` only. Only `lib/cms/contentful/` knows Contentful.
- **DB boundary:** app code imports `@/lib/db` (server), `@/lib/db/browser` (sign-in) or
  `@/lib/db/proxy` only. Only `lib/db/supabase/` knows Supabase. The secret key never
  reaches a browser; RLS on every table. Accounts are optional: never require one to order.
- **Checkout boundary:** UI calls the provider's `submit(draft)` (`features/checkout`); no WhatsApp logic in components.
- **Money:** integer paise; format only at the edge (`lib/format.ts`).
- **Categories are data:** a new category in Contentful needs zero code.
- **Server Components** by default; `'use client'` only for interactive leaves.
- **Validate** env and CMS data with zod at the boundary; trust types inside.

## Code standards

- DRY: before writing, search for an existing component, hook, util or token and reuse it.
  Extract on the second repeat, not the first guess. Small composable pieces.
- No `any`; no non-null `!` without a comment saying why.
- Named exports, one component per file, kebab-case files, PascalCase components.
- Classes via `cn()`; tokens only. Images via `next/image`.
- Comments explain _why_, briefly. JSDoc on exported `lib/` functions.
- Tests: Vitest next to the file for `lib/`, mappers, stores, builders; Playwright for main flows.
- New dependency → say why in the PR.
- UX: mobile-first (375px), tap targets ≥ 44px, WCAG 2.2 AA, motion 200–400ms ease-out,
  honour `prefers-reduced-motion`. No `loading.tsx`.

## Git

`main` = production. Branch `feat/<phase>-<name>`, PR into main. Conventional Commits.

## Working with Nithin

Small steps, brief reasoning. On a real choice, give 2–3 options and a recommendation.
Ask when unclear.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
