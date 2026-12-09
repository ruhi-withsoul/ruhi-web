# Launch runbook

How to take the site live, keep it running and undo a bad release. For the developer.
Background on each piece is in the [README](../README.md); this is the checklist.

---

## 1. Environment variables

Set in **Vercel → Project → Settings → Environment Variables**. Never in the repo.

| Variable                               | Production                               | Preview                     | Notes                                                           |
| -------------------------------------- | ---------------------------------------- | --------------------------- | --------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | `https://<the real domain>`              | the preview domain, or same | Canonical URLs and share images are built from it. No `/` end.  |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`          | the Business number, e.g. `9198…`        | same                        | Fallback only; Site settings › WhatsApp number wins.            |
| `CONTENTFUL_SPACE_ID`                  | ✓                                        | ✓                           |                                                                 |
| `CONTENTFUL_ACCESS_TOKEN`              | ✓ (Delivery API)                         | ✓                           |                                                                 |
| `CONTENTFUL_PREVIEW_TOKEN`             | ✓ (Preview API)                          | ✓                           | Draft mode.                                                     |
| `CONTENTFUL_ENVIRONMENT`               | `master`                                 | `master`                    |                                                                 |
| `CONTENTFUL_REVALIDATE_SECRET`         | 16+ random chars                         | its own value               | `openssl rand -hex 24`. Must match the webhook header.          |
| `CONTENTFUL_PREVIEW_SECRET`            | 16+ random chars                         | its own value               | Must match the preview URLs in Contentful.                      |
| `CMS_SOURCE`                           | **unset**                                | unset                       | `fixtures` is for CI only; the build refuses it in production.  |
| `NEXT_PUBLIC_SUPABASE_URL`             | the project URL                          | same                        | Supabase → Project Settings → Data API.                         |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable key (`sb_publishable_…`) | same                        | Public by design: sign-in runs in the browser; RLS guards data. |
| `SUPABASE_SECRET_KEY`                  | ✓ (secret key, `sb_secret_…`)            | ✓                           | Server-only; bypasses row level security. Never `NEXT_PUBLIC_`. |
| `DB_SOURCE`                            | **unset**                                | unset                       | `off` is for CI only; the build refuses it in production.       |
| `CONTENTFUL_MANAGEMENT_TOKEN`          | **never**                                | **never**                   | Local `.env.local` only, for `pnpm cms:*`.                      |

`VERCEL_ENV` is set by Vercel. The app uses it to load analytics only on Vercel, to allow
the Vercel toolbar on previews (CSP), and to hide `/styleguide` in production.

The build validates every variable (`src/config/env.ts`) and fails with a list of what is
wrong, so a missing secret can't reach production quietly.

## 2. Contentful

### Migrations (content model)

Run from a laptop with `CONTENTFUL_MANAGEMENT_TOKEN` in `.env.local`:

```sh
pnpm cms:migrate --dry-run   # lists what would run
pnpm cms:migrate             # applies new migrations, once each
```

Phase 7 adds `0005-launch-readiness.ts`: business and grievance officer details and the
FSSAI number on Site settings, food fields on Product, and the **Section · Text** type.
All new fields are optional, so existing entries stay valid and publishable.

Migrations only go forward. Never edit one that has run; write a new one.

### Seed (starter content and the policy drafts)

```sh
pnpm cms:seed --dry-run
pnpm cms:seed
```

On an existing space this only adds what is missing. It never overwrites an editor's work.
For Phase 7 it creates the **policy pages and Contact details as unpublished drafts**,
publishes their footer links (hidden until the pages are published), fills the empty
**Help** footer group, and sets **Business name** to "Ruhi" if it is empty. It does not
add food details to existing products: those must come from the real labels.

Then, in Contentful:

- Open **Contact** and move the new **Contact us** text section to the top of its
  **Sections**. The seed can't reorder an existing page.
- Fill in Site settings › business details, grievance officer and FSSAI number.
- Review each policy draft, replace every `[to fill: …]`, and publish (section, then page).
  See [editor-guide.md](./editor-guide.md#publishing-policy-pages).

### Webhook (cache refresh)

**Settings → Webhooks**, one webhook to `POST https://<domain>/api/revalidate` with the
`x-revalidate-secret` header. Full settings: README › _Content updates (revalidation)_.
Check it once after launch: publish a small change and watch it appear within a minute.
**Webhooks → the webhook → Activity log** shows each call and its status (expect 200).

Without the webhook the site still refreshes daily, just slowly.

### Preview URLs

**Settings → Content preview**, a platform with one URL per type (page, product,
category, collection). README › _Previewing drafts_. Policy pages are ordinary Pages, so
the existing Page preview URL works for them.

The CSP lets `https://app.contentful.com` frame the site, for live preview. That host is
in `src/config/cms-hosts.ts`, with the image host.

## 3. Supabase (orders and accounts)

Every checkout is saved to the `orders` and `order_items` tables before the customer is
sent to WhatsApp, with the same ref (`RUHI-7K3M`) the message carries. Saving never
blocks an order: if Supabase is down, the order still goes through WhatsApp and the
error is in the Vercel logs (`[db] …`).

- **Schema:** SQL in `supabase/migrations/`, applied once each, in order. With the
  Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`. Never edit
  one that has run; write a new one.
- **Access:** row level security on every table. Signed out, the publishable key reads
  nothing. Signed in, a customer reads only their own orders and their own profile, and
  can change only their profile. Only the server writes orders, with the secret key,
  through `create_order()`.
- **Finding an order:** the desk at `/admin`, or Table Editor → `orders`, search by
  `ref`. Statuses: `new` → `confirmed` → `ready` → `dispatched` → `delivered`, or
  `cancelled`. Customers see each step at `/track`.
- **Order tracking (Dec 2026):** apply `*_order_steps.sql`, then `*_order_tracking.sql`,
  **before** deploying the code (in that order: Postgres needs new enum values committed
  before they are used). Checkout then asks for a mobile number; orders placed before have
  none and can't be found at `/track` (the desk still has them). `/track` has no rate
  limit of its own: if Vercel logs show many lookups, add a Vercel Firewall rate-limit rule
  on `POST /track`.
- **Check after launch:** place a test order and look for its ref in `orders`.

### Accounts (Supabase Auth)

Accounts are optional; guests order exactly as before. Signing in is an emailed code or
Google. An order placed signed in gets the account's `user_id`; name, town and pincode
are remembered in `profiles` and filled in at the next checkout. Guest orders placed
before signing up are not linked.

Set up once, in the Supabase dashboard (**Authentication**):

1. **URL Configuration:** Site URL `https://<domain>`. Redirect URLs:
   `https://<domain>/auth/callback**`, `https://*-<vercel-team>.vercel.app/auth/callback**`
   (previews) and `http://localhost:3000/auth/callback**`.
2. **Email Templates → Magic Link:** the email must show the code. Put `{{ .Token }}` in
   it, e.g. "Your Ruhi sign-in code is {{ .Token }}". The site asks for the code, not a
   link. Do the same in **Confirm signup** (first sign-in of a new email).
3. **SMTP Settings:** Supabase's own email sends only a few per hour, for testing. Before
   launch, add a sender (e.g. Resend, free tier): host, port, user, password, and a
   from-address on the domain.
4. **Sign In / Providers → Google:** enable, with a client ID and secret from Google
   Cloud Console (OAuth client, type Web; authorised redirect URI
   `https://<project-ref>.supabase.co/auth/v1/callback`).
5. **Rate Limits:** the defaults are fine to start.

Check: sign in with a code on a phone, place an order, and see it under **Your account**.

## 4. Vercel

- **Domain:** Project → Settings → Domains. Add the domain, then set
  `NEXT_PUBLIC_SITE_URL` to it and redeploy.
- **Web Analytics** and **Speed Insights:** turn both on under the project's **Analytics**
  and **Speed Insights** tabs. Until they're on, the scripts at `/_vercel/…` return 404.
  Both are cookieless. Custom events: `add_to_bag`, `open_bag`, `checkout_submitted`,
  `whatsapp_product_click`, `whatsapp_callout_click`
  ([src/lib/analytics.ts](../src/lib/analytics.ts)).
- **Security headers** come from `next.config.ts`. After the first deploy, check them at
  [securityheaders.com](https://securityheaders.com) or with
  `curl -sI https://<domain> | grep -i -E 'content-security|strict-transport'`.

## 5. Launch checklist

1. CI is green on `main` (lint, brand check, typecheck, unit tests, build, e2e and axe,
   Lighthouse).
2. Migrations and seed run (§2). Policy pages reviewed and published. Supabase
   migrations applied (§3).
3. Site settings: WhatsApp number, business details, grievance officer and FSSAI number
   filled in and published.
4. Every live product has real photos with alt text, and food products have food details
   copied from their labels.
5. Production env vars set (§1), domain attached, `NEXT_PUBLIC_SITE_URL` matches it.
6. Analytics and Speed Insights on (§4).
7. On the live site, on a phone: add to bag, check out, and confirm the WhatsApp message
   arrives as expected, and that the order's ref is in Supabase `orders`. Share a product link in WhatsApp and check the preview card.
8. Webhook: publish a small change; it shows within a minute.
9. Search Console: add the domain and submit `https://<domain>/sitemap.xml`.

## 6. Rollback

**Code:** Vercel → Project → **Deployments**, find the last good deployment, **⋯ →
Instant Rollback**. It switches the domain back in seconds, with no rebuild. Then revert
the bad commit on `main` with a PR. A rollback is undone automatically by the next
production deploy.

The Phase 7 content model changes are additive (optional fields, one new type), so older
code runs fine against the migrated space. Rolling code back needs no content changes.

**Content:** in Contentful, open the entry → **Versions** → pick a version → restore and
publish. To take something off the site at once, **Unpublish** it.

**A migration gone wrong:** migrations can't be undone automatically. Write a new
migration that reverses it, or fix fields by hand in Contentful. For bigger changes,
copy the space to a new Contentful environment first and test there
(`CONTENTFUL_ENVIRONMENT`).

## 7. Who to contact

| What                                       | Who                                                         |
| ------------------------------------------ | ----------------------------------------------------------- |
| The website code, deploys, anything broken | Nithin (developer, repo owner)                              |
| Content, products, prices, policies        | The shop owner / editor: [to fill: name, WhatsApp]          |
| Contentful (space, billing, API limits)    | Contentful account owner; support at support.contentful.com |
| Vercel (hosting, domain, analytics)        | Vercel team owner; vercel.com/help                          |
| Domain and DNS                             | [to fill: registrar and account owner]                      |
| WhatsApp Business account                  | [to fill: who holds the phone and the account]              |
