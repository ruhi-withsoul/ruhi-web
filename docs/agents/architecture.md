# Architecture

```
src/
  app/            routes only: thin pages calling lib/ and rendering components
    (site)/       every shop page, inside the header and footer ((site)/layout)
    admin/        the orders desk, with its own frame
    not-found.tsx unmatched URLs: wraps itself in SiteChrome; notFound() from a shop
                  page lands in (site)/not-found.tsx, inside the frame already
    */opengraph-image.tsx  stay OUTSIDE (site): inside a route group Next adds a hash
                  to their URLs, and lib/routes names them exactly
  proxy.ts        refreshes the sign-in session before /account and /admin (only there)
  components/
    ui/           primitives (Button, Section, Heading, Select, DatePicker, ...)
    brand/        Logo, motifs, illustrations
    layout/       header, footer, nav
    sections/     one renderer per CMS section type + section-renderer map
    product/ shop/ collection/ seo/ og/ motion/
  hooks/          shared client hooks (usePointerDownOutside, useModalDialog)
  features/
    account/      sign-in form, account page parts, account actions
    admin/        the orders desk (list, search, order detail, status and note actions) and the team page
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
- Dynamic routes (`[slug]`, `[...path]`) read `params` inside `<Suspense>` with a page-shaped
  skeleton: the App Shell is one per route and can't know the URL, so without it a click
  waits for the server (Next warns in dev). Still static (`ensureStatic = "navigation"`),
  and production still sends a real 404 or redirect.
- Swapping CMS must touch only `lib/cms/contentful/`; ESLint enforces the import boundary.

## Content model

- Changes go in a new `scripts/contentful/migrations/NNNN-*.ts`; never edit one that has run.
- Help text on every field, then update the mapper. Tests check model, mappers and seed agree.
- `CONTENTFUL_MANAGEMENT_TOKEN` is for local scripts only; app code never reads it.

## Fill your own

- A pouch or box is a Product with `fillings` (links to `filling` entries) and `maxFillings`.
  Any such product shows the picker; no code per product or category.
- Customers choose 1 to `maxFillings`, repeats counting. Price for one = product (or option)
  price + each filling's price × count. `lib/fillings.ts` holds the rules for both the picker's
  running price and the server's; only the server's (reconcile) is trusted.
- A bag line carries `fillings: [{id, qty}]`; different fillings make a different line (bag v2).
  A filling sold out or gone blocks the line (`fillingsChanged`) until it is removed.
- Orders keep a snapshot in `order_items.fillings` (jsonb), shown on the desk and in "Your orders".

## Enquiries (weddings and large orders)

- `/enquire`: four steps (occasion and date → how many and budget → packaging → about you),
  then WhatsApp. For 50 to 500+ pieces, a conversation about a quote rather than a bag.
- Choices live in `lib/enquiry-options.ts`; the `enquiries` table checks the same values, so a
  new choice needs a migration. Rules in `features/enquiry/details.ts` (form and server).
- `sendEnquiry` checks again, saves through `saveEnquiry` (best effort, refs `ENQ-XXXX`), then the
  UI calls `getEnquiryProvider().submit(draft)` from `features/checkout/providers`.
- Desk: `/admin/enquiries` (new → replied → booked, or closed). It shares the orders desk's
  toolbar, history, notes and status buttons; moves live in `features/admin/transitions.ts`.
- Ways in: the menu and footer links (live space: `pnpm cms:enquiry-links`, idempotent,
  `--dry-run` first), the home banner, a banner on listings that hold made-in-quantity
  products (min order ≥ 10), a nudge on those product pages, and one in the bag at 50+ of a line.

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
- Pages stay static: nothing outside `/account` and `/admin` reads the session. The header's account
  link is plain; `src/proxy.ts` refreshes the session for `/account` and `/admin` only,
  and redirects signed-out visitors to `/sign-in?next=` before render (a redirect from
  inside the page's `<Suspense>` flashed an empty page first). The pages check again.
  `/account` shows team members a button to `/admin`. Checkout learns who is signed in through a server action after load.
- A signed-in order gets `user_id` from the verified session, never from the browser.
- Redirect targets (`?next=`) go through `safeNextPath` (same-site paths only).

## Orders desk (/admin)

- For the team in `public.admins`. Owners invite people by email and remove staff at
  `/admin/team` (`*_admin_team.sql`); an invite is taken up when that verified email
  signs in and opens `/admin` (`getAdmin`). Owners can't be removed from the site;
  make or unmake one in the SQL editor. The database decides: row level security lets admins read
  every order, change only `status`, and read and add notes; everyone else sees
  only their own orders. The page and actions check `getAdmin()` too, for clear messages.
- Every status change is logged in `order_events` by a trigger (who, when), even from
  Supabase's Table Editor. Notes live there too, never on `orders`, which customers can read.
- Status changes say what they expect (`from`): if someone changed it first, nothing
  is written and the desk shows the latest. Every change can be undone.
- One URL holds the view: `?status=` tab, `?q=` search, `?order=` open order. A full
  ref (`ruhi 7k3m`) opens that order. A run of digits also searches phones.
- Statuses live in `lib/order-status.ts` (same values as the `order_status` enum):
  new → confirmed → ready → dispatched → delivered, or cancelled; ready can skip to
  delivered (handed over in person). Moves and their undo are in `features/admin/transitions.ts`.
  "Open" (`OPEN_ORDER_STATUSES`) drives the desk's tab, due dates and "In progress".

## Order tracking (/track)

- Checkout requires a mobile number, stored as digits with the country code
  (`lib/phone.ts`: `98123 45678` and `+91 98123-45678` are both `919812345678`). Saved
  details remember it.
- `/track` is static; the form reads `?ref=` in the browser (the thank-you page links
  there). `findOrderAction` reads ref and phone again and calls `trackOrder`, which reads
  with the secret key: only lines, dates and status steps, never name, address or notes.
  A wrong ref and a wrong phone get the same answer. The phone never goes in a URL.

## Environment

See `.env.example`; validated in `config/env.ts`. Never commit `.env.local`. Secrets live in Vercel.
