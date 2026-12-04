# Architecture

```
src/
  app/            routes only: thin pages calling lib/ and rendering components
  components/
    ui/           primitives (Button, Section, Heading, Select, DatePicker, ...)
    brand/        Logo, motifs, illustrations
    layout/       header, footer, nav
    sections/     one renderer per CMS section type + section-renderer map
    product/ shop/ collection/ seo/ og/ motion/
  hooks/          shared client hooks (usePointerDownOutside, useModalDialog)
  features/
    cart/         bag store, hooks, drawer
    checkout/     provider interface + providers (whatsapp now, payments later)
  lib/
    cms/          the ONLY code that knows Contentful
      types.ts    domain types · tags.ts cache tags · index.ts public API
      contentful/ fetch client, zod mappers, webhook → tags, image loader
    routes.ts     URL scheme, NEW_TAB · format.ts money/date formatting
    utils/        cn(), storage (safe local/session storage, zod-checked)
  config/         site.ts, env.ts (zod, fails the build), patterns.ts (shared regexes)
scripts/contentful/  content model as code: migrations/NNNN-*.ts, migrate, seed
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

## Environment

See `.env.example`; validated in `config/env.ts`. Never commit `.env.local`. Secrets live in Vercel.
