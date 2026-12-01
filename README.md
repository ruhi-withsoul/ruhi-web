# Ruhi — website

Storefront for **Ruhi** ("of the soul"), _Crafted with Soul_.

Ruhi starts with thank-you pouches, gift boxes and wedding favours (chocolates, cashews,
flowers), and will grow into clothing, accessories and jewellery. Delivery is Kerala first
(Kochi, Thrissur). Customers build a cart and send the order over WhatsApp. Online payments
come later.

Brand, architecture and code rules live in [CLAUDE.md](./CLAUDE.md). Read it before
contributing.

## Stack

- [Next.js](https://nextjs.org) (App Router) with React Server Components
- TypeScript (strict, `noUncheckedIndexedAccess`)
- Tailwind CSS v4
- Contentful (CMS, from Phase 2)
- zod for validating env and CMS data
- Vitest for unit tests, Prettier and ESLint for code style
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
| `pnpm format`       | Format all files with Prettier                    |
| `pnpm format:check` | Check formatting without writing (used in CI)     |

## Environment variables

All variables are validated with zod in [src/config/env.ts](./src/config/env.ts). The build
fails with a clear message if a required one is missing or malformed. See
[.env.example](./.env.example) for the template.

| Variable                       | Required | Notes                                                      |
| ------------------------------ | -------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`         | Yes      | Public site URL, e.g. `https://example.com`                |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`  | Yes      | Digits only with country code, no `+`, e.g. `9198xxxxxxxx` |
| `CONTENTFUL_SPACE_ID`          | Phase 2  | Contentful space                                           |
| `CONTENTFUL_ACCESS_TOKEN`      | Phase 2  | Delivery API token (server-only)                           |
| `CONTENTFUL_PREVIEW_TOKEN`     | Phase 2  | Preview API token (server-only)                            |
| `CONTENTFUL_ENVIRONMENT`       | No       | Defaults to `master`                                       |
| `CONTENTFUL_REVALIDATE_SECRET` | Phase 2  | Shared secret for the Contentful revalidate webhook        |

Never commit `.env.local`. Production secrets are set in Vercel project settings only.

## Branch workflow

- `main` is production and deploys to Vercel.
- Work on `feat/<phase>-<name>` branches (for example `feat/phase-1-brand-ui`) and open a PR
  into `main`.
- Use [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `chore:`,
  `refactor:`, `docs:`, `ci:`.
- Before every commit, run `pnpm lint && pnpm typecheck && pnpm test`.
- CI ([.github/workflows/ci.yml](./.github/workflows/ci.yml)) runs format check, lint,
  typecheck, tests and a build on every PR and on pushes to `main`.
