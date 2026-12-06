<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logos/ruhi-full-cream.svg">
  <img src="public/brand/logos/ruhi-full-maroon.svg" alt="Ruhi" width="240">
</picture>

### Crafted with Soul

_Ruhi_ means "of the soul". Thank-you pouches, gift boxes and wedding favours,<br>
filled with the things you choose and delivered across Kerala.

[![CI](https://github.com/ruhi-withsoul/ruhi-web/actions/workflows/ci.yml/badge.svg)](https://github.com/ruhi-withsoul/ruhi-web/actions/workflows/ci.yml)
![Accessibility](https://img.shields.io/badge/Lighthouse_a11y-100-CC9B60?style=flat-square&labelColor=4A1421)
![WCAG](https://img.shields.io/badge/WCAG-2.2_AA-CC9B60?style=flat-square&labelColor=4A1421)
![Node](https://img.shields.io/badge/node-26-CC9B60?style=flat-square&logo=nodedotjs&logoColor=FEF7E7&labelColor=4A1421)

[![Next.js](https://img.shields.io/badge/Next.js-16-722132?style=for-the-badge&logo=nextdotjs&logoColor=FEF7E7)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-722132?style=for-the-badge&logo=react&logoColor=FEF7E7)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-722132?style=for-the-badge&logo=typescript&logoColor=FEF7E7)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-722132?style=for-the-badge&logo=tailwindcss&logoColor=FEF7E7)](https://tailwindcss.com)
[![Contentful](https://img.shields.io/badge/Contentful-CMS-722132?style=for-the-badge&logo=contentful&logoColor=FEF7E7)](https://www.contentful.com)
[![Vercel](https://img.shields.io/badge/Vercel-deployed-722132?style=for-the-badge&logo=vercel&logoColor=FEF7E7)](https://vercel.com)

[![pnpm](https://img.shields.io/badge/pnpm-11-4A1421?style=flat-square&logo=pnpm&logoColor=CC9B60)](https://pnpm.io)
[![zod](https://img.shields.io/badge/zod-4-4A1421?style=flat-square&logo=zod&logoColor=CC9B60)](https://zod.dev)
[![Motion](https://img.shields.io/badge/Motion-14-4A1421?style=flat-square&logo=framer&logoColor=CC9B60)](https://motion.dev)
[![Vitest](https://img.shields.io/badge/Vitest-5-4A1421?style=flat-square&logo=vitest&logoColor=CC9B60)](https://vitest.dev)
[![Playwright](https://img.shields.io/badge/Playwright-e2e-4A1421?style=flat-square)](https://playwright.dev)
[![WhatsApp](https://img.shields.io/badge/orders_via-WhatsApp-4A1421?style=flat-square&logo=whatsapp&logoColor=CC9B60)](#how-an-order-works)

[Editor guide](./docs/editor-guide.md) · [Launch runbook](./docs/launch-runbook.md) ·
[Rules for contributors and AI agents](./AGENTS.md) · [Brand](./docs/agents/brand.md)

</div>

---

## About

Ruhi starts with thank-you pouches, gift boxes and wedding favours, filled with what the
customer chooses, and will grow into clothing, accessories and jewellery. Customers build a
bag and send the order over WhatsApp. Online payments come later.

### Palette

![maroon](https://img.shields.io/badge/maroon-%23722132-722132?style=flat-square)
![gold](https://img.shields.io/badge/gold-%23CC9B60-CC9B60?style=flat-square)
![cream](https://img.shields.io/badge/cream-%23FEF7E7-FEF7E7?style=flat-square&labelColor=722132)
![blush](https://img.shields.io/badge/blush-%23F3DCCB-F3DCCB?style=flat-square&labelColor=722132)
![plum](https://img.shields.io/badge/plum-%234A1421-4A1421?style=flat-square)

Playfair Display for headings, Cormorant Garamond for body. Full rules:
[docs/agents/brand.md](./docs/agents/brand.md).

### How an order works

```mermaid
flowchart LR
  CMS[(Contentful)] -->|lib/cms · cached + tagged| Pages[Next.js pages]
  Pages --> Bag[Bag]
  Bag -->|"submit(draft)"| Provider{{Checkout provider}}
  Provider --> WA[WhatsApp Business]
  Provider -.->|later| Pay[Payments]
  CMS -->|webhook| Revalidate["/api/revalidate"]
  Revalidate -.-> Pages
```

## Stack

- [Next.js](https://nextjs.org) (App Router) with React Server Components
- TypeScript (strict, `noUncheckedIndexedAccess`)
- Tailwind CSS v4, with only the brand tokens
- Contentful (CMS), read through a small fetch client in `src/lib/cms`
- zod for validating env and CMS data
- Vitest for unit tests, Playwright and axe-core for e2e, Prettier and ESLint for style
- pnpm, deployed on Vercel

## Setup

Requirements: Node 26 (see [.nvmrc](./.nvmrc)) and pnpm (the version is pinned in
`packageManager`; `corepack enable` picks it up).

```sh
nvm use                     # or install Node 26 another way
corepack enable
pnpm install
cp .env.example .env.local  # then fill in the values
pnpm dev                    # http://localhost:3000
```

## Scripts

| Script              | What it does                                      |
| ------------------- | ------------------------------------------------- |
| `pnpm dev`          | Start the dev server                              |
| `pnpm build`        | Production build                                  |
| `pnpm start`        | Serve the production build                        |
| `pnpm lint`         | ESLint                                            |
| `pnpm typecheck`    | Generate Next.js route types, then `tsc --noEmit` |
| `pnpm test`         | Run Vitest once                                   |
| `pnpm test:watch`   | Run Vitest in watch mode                          |
| `pnpm test:e2e`     | Playwright smoke tests against `next start`       |
| `pnpm format`       | Format all files with Prettier                    |
| `pnpm format:check` | Check formatting without writing (used in CI)     |
| `pnpm check:brand`  | Fail on hex colours, shadows or gradients in src/ |
| `pnpm cms:migrate`  | Apply new content-model migrations to Contentful  |
| `pnpm cms:seed`     | Fill an empty space with starter content          |

## Environment variables

<details>
<summary>All variables and what they do</summary>

All variables are validated with zod in [src/config/env.ts](./src/config/env.ts). The build
fails with a clear message if a required one is missing or malformed. See
[.env.example](./.env.example) for the template.

| Variable                               | Required | Notes                                                                 |
| -------------------------------------- | -------- | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Yes      | Public site URL, e.g. `https://example.com`                           |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`          | Yes      | Digits only with country code, no `+`, e.g. `9198xxxxxxxx`            |
| `CONTENTFUL_SPACE_ID`                  | Yes      | Contentful space                                                      |
| `CONTENTFUL_ACCESS_TOKEN`              | Yes      | Delivery API token (server-only)                                      |
| `CONTENTFUL_PREVIEW_TOKEN`             | Yes      | Preview API token (server-only)                                       |
| `CONTENTFUL_ENVIRONMENT`               | No       | Defaults to `master`                                                  |
| `CONTENTFUL_REVALIDATE_SECRET`         | Yes      | Webhook secret, 16+ characters (server-only)                          |
| `CONTENTFUL_PREVIEW_SECRET`            | Yes      | Secret in Contentful's preview URLs, 16+ characters                   |
| `CONTENTFUL_MANAGEMENT_TOKEN`          | Scripts  | Local only, for `cms:*` scripts. Never set it in Vercel               |
| `CMS_SOURCE`                           | No       | `fixtures` serves the seed content from memory: CI and e2e            |
| `NEXT_PUBLIC_SUPABASE_URL`             | Yes      | Supabase project URL                                                  |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes      | Supabase publishable key: sign-in runs in the browser                 |
| `SUPABASE_SECRET_KEY`                  | Yes\*    | Supabase secret key (server-only), writes orders                      |
| `DB_SOURCE`                            | No       | `off` saves no orders: CI and e2e. \*Then the secret key isn't needed |

</details>

Never commit `.env.local`. Production secrets are set in Vercel project settings only.

## Branch workflow

- `main` is production and deploys to Vercel.
- Work on `feat/<phase>-<name>` branches (for example `feat/phase-1-brand-ui`) and open a PR
  into `main`.
- Use [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `chore:`,
  `refactor:`, `docs:`, `ci:`.
- Before every commit, run `pnpm lint && pnpm check:brand && pnpm typecheck && pnpm test`.
- CI ([.github/workflows/ci.yml](./.github/workflows/ci.yml)) runs format check, lint,
  typecheck, tests, a build, the Playwright smoke tests and Lighthouse on the home page
  (mobile; warnings only) on every PR and on pushes to `main`.
- Commit messages are checked by commitlint: locally by a husky `commit-msg` hook
  (installed by `pnpm install`), and in CI for every commit and the title of each PR.
- Releases are automatic. On each push to `main`, release-please keeps a
  `chore(main): release x.y.z` PR open with the next version, `package.json` and
  `CHANGELOG.md`. Merging it tags `vX.Y.Z` and publishes a GitHub Release.
  `feat` → minor, `fix` → patch, `!` / `BREAKING CHANGE` → minor while below 1.0.
- Dependabot opens grouped update PRs every Monday for npm packages and GitHub Actions,
  skipping versions less than a week old.

### End-to-end tests

Playwright runs against the production build at 375px and 1280px. With
`CMS_SOURCE=fixtures` the site reads the seed content
([scripts/contentful/seed](./scripts/contentful/seed)) from memory instead of Contentful, so
the tests need no network or API quota (env validation refuses it in production). Its images
are the seed placeholders, written to `public/fixture-images/` (gitignored) by
`pnpm fixtures:images`:

```sh
pnpm exec playwright install chromium   # once
pnpm fixtures:images                    # once, or after the seed images change
CMS_SOURCE=fixtures pnpm build
pnpm test:e2e
```

### Lighthouse

[lighthouserc.json](./lighthouserc.json) checks the key pages on mobile (home, shop, a
category, a collection, a product, checkout, the thank-you page, a policy page). It fails
on accessibility below 100 or CLS above 0.1, and warns on performance below 90. After the
build above (Lighthouse needs Chrome; Playwright's Chromium works via `CHROME_PATH`):

```sh
CMS_SOURCE=fixtures pnpm dlx @lhci/cli@0.16.1 autorun   # reports in .lighthouseci/
```

axe-core runs inside the e2e suite (`e2e/a11y.spec.ts`): no serious or critical
violations on the same pages, the 404 and Contact.

## Content (Contentful)

The site reads Contentful through [src/lib/cms](./src/lib/cms) only. Routes and components
import from `@/lib/cms`; ESLint blocks imports of its internals and of the Contentful SDKs.

### Content model and starter content

The content model is code: numbered migrations in
[scripts/contentful/migrations](./scripts/contentful/migrations). With
`CONTENTFUL_SPACE_ID` and `CONTENTFUL_MANAGEMENT_TOKEN` (a personal access token) in
`.env.local`:

```sh
pnpm cms:migrate --dry-run   # show what would be applied
pnpm cms:migrate             # apply new migrations, once each
pnpm cms:seed --dry-run      # write placeholder images to scripts/contentful/.cache, no API calls
pnpm cms:seed                # create starter content in an empty space
```

- `cms:migrate` first makes `en-IN` the default locale (only while the space is empty), then
  applies each pending migration and records it in a "Website setup (do not edit)" entry, so
  re-runs only apply new files. To change the model, add a new `NNNN-name.ts`; never edit
  one that has run.
- `cms:seed` is safe to re-run: every entry has a fixed ID, and anything that already exists
  is left untouched, except fields a later migration added (`backfill` in
  [seed/content.ts](./scripts/contentful/seed/content.ts)), which are filled in while still
  empty. An entry with unpublished edits gets the field but stays a draft. Images are generated placeholders (blush, gold lotus, "PLACEHOLDER").
  Replace them with real photos in Contentful, and write a Description on each image: it is
  the alt text.

### Content updates (revalidation)

Pages are cached and tagged; a Contentful webhook tells the site what changed. In
Contentful: **Settings → Webhooks → Add webhook**:

| Setting      | Value                                                                    |
| ------------ | ------------------------------------------------------------------------ |
| URL          | `POST https://<site>/api/revalidate`                                     |
| Triggers     | Entry: publish, unpublish, delete. Asset: publish, unpublish, delete     |
| Filters      | Environment ID equals `master`                                           |
| Headers      | Secret header `x-revalidate-secret` = the `CONTENTFUL_REVALIDATE_SECRET` |
| Content type | `application/json`, default payload                                      |

How a change maps to cache tags is in
[src/lib/cms/contentful/webhook.ts](./src/lib/cms/contentful/webhook.ts) (unit-tested). If a
webhook is ever missed, cached content still refreshes daily.

### Previewing drafts

`/api/draft` turns on Next.js draft mode (the Preview API, no caching) and opens the entry's
page. `/api/draft/disable?redirect=/path` turns it off. In Contentful: **Settings → Content
preview → Add preview platform** ("Ruhi website"), and set these URLs, with `<site>` as the
production or a Vercel preview domain (or `http://localhost:3000`) and `<secret>` as
`CONTENTFUL_PREVIEW_SECRET`:

| Content type | Preview URL                                                                         |
| ------------ | ----------------------------------------------------------------------------------- |
| Page         | `https://<site>/api/draft?secret=<secret>&type=page&slug={entry.fields.slug}`       |
| Product      | `https://<site>/api/draft?secret=<secret>&type=product&slug={entry.fields.slug}`    |
| Category     | `https://<site>/api/draft?secret=<secret>&type=category&slug={entry.fields.slug}`   |
| Collection   | `https://<site>/api/draft?secret=<secret>&type=collection&slug={entry.fields.slug}` |

The route checks the entry exists and builds the redirect itself, so it can't be used to
send people elsewhere.
