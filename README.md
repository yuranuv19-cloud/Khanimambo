# Kanimambo Serviços

Plataforma de serviços profissionais para Moçambique — encontre um electricista,
canalizador, mecânico e outros profissionais verificados, perto de si.

This is the MVP scaffold for the product brief (Fase 1: Maputo + Matola,
11 launch categories, 500 MZN/mês subscription, manual M-Pesa confirmation).

**Verified working:** `npm install`, `npx prisma generate`, `npx tsc --noEmit`
(0 errors across 60+ files), `npm run build` (all 32 routes compile, 87KB
shared JS — well under the brief's 500KB/3G target), and `npm run lint` (clean)
all pass on this machine. What's **not yet verified** is anything that touches
a live database — there's no real Supabase project connected yet, so
`npm run dev` will start but any page that queries the DB will fail to connect
until you complete step 2 below.

## 0. Prerequisites

Node.js 20+ and npm are already installed on this machine.

## 1. Install dependencies

Already done on this machine (`node_modules/` exists). On a fresh clone: `npm install`.

## 2. Set up the database (Supabase, free tier) — the one step still needed

`.env.local` already exists here with a working `SESSION_SECRET` and every
other value filled in — **except `DATABASE_URL`, which is a placeholder**
pointing at a non-existent local Postgres. Replace it with a real one:

1. Create a project at https://supabase.com (free tier is enough well past 100 professionals).
2. Project Settings → Database → Connection string → copy the **URI** (Transaction pooler).
3. Paste it into `DATABASE_URL` in `.env.local`.
4. Push the schema and seed the launch categories/cities:
   ```bash
   npm run db:push
   npm run db:seed
   ```

## 3. Set up image uploads (Cloudinary, free tier)

Create a free account at https://cloudinary.com, then copy Cloud Name, API Key,
and API Secret from the dashboard into `.env.local`. Without these, photo
upload fails with a clear error instead of silently doing nothing.

## 4. Set ADMIN_PHONE and run

`ADMIN_PHONE` in `.env.local` is currently a placeholder (`+258840000000`) —
change it to your own phone number (E.164 format). Then:

```bash
npm run dev
```

Open http://localhost:3000.

**To get backoffice access:** go to `/registar-profissional` and register using
the same number as `ADMIN_PHONE`. There's no separate admin login at MVP —
admin is a phone allow-list checked against a normal session
(`src/lib/auth.ts` → `isAdminSession`). Once registered, `/admin` is open to you.

**SMS in development:** `SMS_PROVIDER=console` (the default) prints the OTP
code to your terminal instead of sending a real SMS — that's how you'll log in
until a real SMS provider is wired up (see "What's stubbed" below).

## What's implemented

- Public site: home, `/servicos`, `/servicos/[categoria]`, `/servicos/[categoria]/[cidade]`
  (the SEO-important page), professional profile pages
- Contact gating: a professional's phone/WhatsApp is hidden until a client
  submits the "Ver contacto" form — this matches your answer to brief section 17 Q4
- Quote request flow (`/pedir-orcamento`) — broadcasts to the backoffice; a
  professional sees matching open requests in `/painel/pedidos` and can respond
- Professional registration: phone + SMS OTP, no password, under 3 minutes
- Professional dashboard (`/painel`): profile editor, portfolio manager, leads,
  reviews with one allowed reply each, subscription payment submission
- Backoffice (`/admin`): approve/reject professionals, tiered verification,
  confirm/reject subscription payments, review moderation
- Full review loop: professional marks a request "concluído" in `/painel/pedidos`
  → gets a `/avaliar/[id]` link to send the client → client reviews without
  needing an account, phone-matched against the completed service as the only
  fraud check (brief section 8.1)
- Weighted, time-decayed rating average and computed verification badges
  (never stored/stale — see `src/lib/ratings.ts`)
- "Destaque" paid add-on (brief section 9.2) boosts a professional to the top
  of `/servicos/[categoria]/[cidade]` while its confirmed period is active,
  with a visible badge on the card — see `isFeatured()` in `src/lib/ratings.ts`
- Image upload via Cloudinary (auto WebP/compression for 3G users)
- Mobile-first Tailwind UI, 44px minimum tap targets, PWA manifest with real icons

## What's stubbed / explicitly deferred to Fase 2

- **Real SMS sending.** `src/lib/auth.ts` → `sendSms()` throws for any provider
  other than `console`. Wire up Twilio or a Mozambique-local aggregator there.
- **Automatic quote-request distribution by WhatsApp.** Right now professionals
  have to check `/painel/pedidos`; brief section 7.2 wants an automatic WhatsApp
  ping. Noted with a `TODO(fase 2)` in `src/app/api/orcamento/route.ts`.
- **M-Pesa/e-Mola API integration.** Payments are confirmed manually in
  `/admin/subscricoes` by design (brief section 9.4) — this is correct for MVP,
  not a shortcut to fix later unless volume grows past ~200 subscribers.
- **Legal pages** (`/termos`, `/privacidade`) are clearly-marked drafts — brief
  section 15 requires a lawyer's review before launch, don't skip that.
- **App icons are placeholders.** `scripts/generate-icons.js` produced a plain
  brand-color circle mark so the PWA manifest doesn't 404 — swap
  `public/icon-192.png` / `icon-512.png` for a real logo before launch.

## Known npm audit findings (checked, not ignored)

`npm audit` reports findings against `next` and a `glob` copy nested inside
`eslint-config-next`. Both checked and left as-is:
- `next` is pinned to `14.2.35`, the actual patched release for the 14.x line
  (`npm ls next` confirms only that one copy exists) — the advisory's affected-range
  metadata is broader than its patched-version list for older maintenance
  branches, which is why audit still flags it. Re-verify with `npm audit` after
  any future `npm install` in case a real regression shows up.
- The `glob` finding is a command-injection risk in glob's CLI, scoped to
  `@next/eslint-plugin-next`'s own dev-only dependency tree — never imported by
  the app, never shipped in the production build.
Fixing either "properly" means an unplanned breaking jump to Next 16 — not worth
doing as a side effect of a lint install. Revisit deliberately, later.

## Deploying

- **Hosting**: push this repo to GitHub, import it at https://vercel.com (free tier).
  Add the same environment variables from `.env.local` in the Vercel project settings.
- **Domain**: register `kanimamboservicos.co.mz` (and `.com` as backup) — this is
  where most of the €500 budget should go, since hosting/DB/images are all free tier.

## Open items from the product brief worth resurfacing

- Brief section 17 Q1 answer ("Rovuma ao Maputo") conflicts with the Fase 1 city
  scope (Maputo + Matola only). Resolved here by seeding all major cities so
  `/servicos/[categoria]/[cidade]` always renders, but only marking Maputo/Matola
  as `isLaunchCity` for recruitment focus — see `prisma/seed.ts`.
- Brief section 17 Q4 answer (contact hidden until a request is made) conflicts
  with section 7.1's "click WhatsApp directly from the profile" flow. Implemented
  Q4's answer since it was the more deliberate, explicit decision.
