# Architecture

```
src/
  app/            routes only: thin pages calling lib/ and rendering components
  proxy.ts        refreshes the sign-in session before /account (only there)
  components/
    ui/           primitives (Button, Section, Heading, Select, DatePicker, ...)
    brand/        Logo, motifs, illustrations
    layout/       header, footer, nav
    sections/     one renderer per CMS section type + section-renderer map
    product/ shop/ collection/ seo/ og/ motion/
  hooks/          shared client hooks (usePointerDownOutside, useModalDialog)
  features/
    account/      sign-in form, account page parts, account actions
    cart/         bag store, hooks, drawer
    checkout/     provider interface + providers (whatsapp now, payments later)
  lib/
    db/           the ONLY code that knows Supabase: orders and accounts
      index.ts    server API · browser.ts sign-in (client) · proxy.ts session refresh
      types.ts    domain types · supabase/ clients, queries, auth
    cms/          the ONLY code that knows Contentful
      types.ts    domain types · tags.ts cache tags · index.ts public API
      contentful/ fetch client, zod mappers, webhook → tags, image loader
    routes.ts     URL scheme, NEW_TAB · format.ts money/date formatting
    utils/        cn(), storage (safe local/session storage, zod-checked)
  config/         site.ts, env.ts (zod, fails the build), patterns.ts (shared regexes)
scripts/contentful/  content model as code: migrations/NNNN-*.ts, migrate, seed
supabase/migrations/ database schema as code: <timestamp>_<name>.sql
```

## CMS and caching

- Every `lib/cms` read is `'use cache'` + `cacheTag`; the Contentful webhook revalidates by tag.
- One request per read (use `include` depth), never a fetch per card — the Free plan caps API calls.
- Pages are static; no route `loading.tsx` (it makes every page flash its fallback).
- Swapping CMS must touch only `lib/cms/contentful/`; ESLint enforces the import boundary.

## Content model

- Changes go in a new `scripts/contentful/migrations/NNNN-*.ts`; never edit one that has run.
- Help text on every field, then update the mapper. Tests check model, mappers and seed agree.
- `CONTENTFUL_MANAGEMENT_TOKEN` is for local scripts only; app code never reads it.

## Database and accounts

- `prepareOrder` saves each order through `saveOrder` from `@/lib/db` before the provider
  runs. Best effort: a failure is logged and the order still goes ahead. A taken ref is
  retried with a new one.
- Writes use the secret key on the server only (`server-only` guards the client). Every
  table has row level security on; add a policy only for what a customer may read.
- Schema changes go in a new `supabase/migrations/*.sql`; never edit one that has run.
- `DB_SOURCE=off` (CI, e2e, unit tests) saves nothing; refused in production.
- Accounts are optional, never needed to order. Sign-in (email code, Google) runs in the
  browser through `@/lib/db/browser`, so Supabase's per-IP limits apply per customer.
  The session lives in cookies; the server reads it with `getCurrentAccount()`.
- Pages stay static: nothing outside `/account` reads the session. The header's account
  link is plain; `/account` reads the session behind `<Suspense>` and redirects to
  `/sign-in?next=` when signed out. `src/proxy.ts` refreshes the session for `/account`
  only. Checkout learns who is signed in through a server action after load.
- A signed-in order gets `user_id` from the verified session, never from the browser.
- Redirect targets (`?next=`) go through `safeNextPath` (same-site paths only).

## Environment

See `.env.example`; validated in `config/env.ts`. Never commit `.env.local`. Secrets live in Vercel.
