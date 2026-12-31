# REHSA — Luxury Jewellery E-Commerce Platform

A complete, production-ready luxury jewellery e-commerce website built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma** — cinematic storefront, full checkout with Cash on Delivery and manual Easypaisa advance-payment verification, and a complete admin CMS, all database-driven.

```
Stack: Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS 3 · Prisma 6 (SQLite dev / PostgreSQL prod)
       Framer Motion (scroll experiences) · Zustand (cart) · jose (JWT sessions) · bcryptjs · Zod
```

---

## 1. Quick Start

```bash
# 1. install dependencies
npm install

# 2. configure environment
cp .env.example .env        # defaults work for local dev (SQLite)

# 3. create + seed the database (20 products, CMS content, coupons, zones, admins)
npm run db:setup            # = prisma db push && tsx prisma/seed.ts
# — or skip this step: a ready-seeded database ships at prisma/prod.db.
#   To use it directly, set DATABASE_URL="file:./prisma/prod.db" in .env
#   (product photos live in public/uploads — keep that folder).

# 4. run it
npm run dev                 # development  → http://localhost:3000
# — or —
npm run build && npm start  # production
```

### Admin console — `http://localhost:3000/admin`

| Username | Password | Role | Access |
|---|---|---|---|
| `owner` | `rehsa2026` | owner | Everything (settings, export, content, orders, payments) |
| `staff` | `atelier2026` | staff | Dashboard, orders, products, media only |

> **Change both passwords immediately** in Admin → Settings → Team & Security.

Seed coupons for testing: `REHSA10` (10% over Rs 5,000) · `WELCOME500` (Rs 500 over Rs 3,000) · `BRIDAL15` (15% over Rs 50,000).

---

## 2. What's Inside

### Storefront (`/`)
- **Cinematic homepage** — 12 CMS sections (hero with staged entrance, trust marquee, featured collections, best sellers, editorial, new arrivals, floating parallax composition, brand story, promo banner, testimonials, Instagram gallery, newsletter), drag-reorderable and individually hideable from the CMS.
- **Scroll experience** — Framer Motion reveals, clip-path image wipes, parallax layers, 3D tilt product cards, animated hero typography; fully disabled under `prefers-reduced-motion`.
- **Shop** — server-rendered filtering (category, collection, tag, price, availability, full-text search) with shareable URLs, 6 sort orders, quick view, wishlist.
- **Product pages** — multi-angle gallery with hover zoom, variants, stock states, accordions, related products, JSON-LD structured data, mobile sticky add-to-bag.
- **Cart** — sliding drawer + full page, server-quoted totals, free-shipping progress, coupons.
- **Checkout** — COD (default) and Easypaisa advance with live server-computed totals, receipt upload, transaction ID, confirmation. City rules (Quetta is advance-only in seed).
- **Accounts** — register/login (bcrypt), guest checkout, order tracking, profile, password change, password reset.
- **Content pages** — About, Contact (messages → admin inbox), FAQ, Shipping, Returns, Privacy, Terms, 404, sitemap.xml, robots.txt.

### Payments
- **COD** — order starts `unpaid`; marking `delivered` in admin auto-records collection.
- **Easypaisa advance** — configurable account details + copy button, live discounted amount & savings, validated receipt upload (MIME + size + **magic-byte** checks), TID, confirmation checkbox → order enters `pending-verification`; **only an authenticated admin can verify** (order auto-confirms) or reject. Every action audited.
- **Advance discount** — 0–50%, editable in CMS, applied **only** by the server-side pricing engine.

### Admin Console (`/admin`)
Dashboard (revenue chart, status counts, best sellers, recent orders) · Orders (filters, detail with proof viewer, verify/reject, status flow, notes, activity timeline) · Products (full CRUD, duplicate, media-library picker, variants, SEO, publish flags) · Customers (auto-created from orders, lifetime value, notes, block) · Content & Sections (drag-reorder, visibility, per-section editors; About hero, FAQ, policies, collections & banners, testimonials) · Checkout & Payments CMS · Discounts (percent/fixed coupons + advance discount) · Shipping (city zones, COD availability, ETA, thresholds) · Media Library (78 seeded images; validated uploads + add-by-URL + alt text) · Settings (brand, contacts, socials, currency, SEO, announcement, maintenance mode, password, JSON export) · Audit Log.

---

## 3. Architecture

```
src/
├── app/
│   ├── (store)/            # storefront route group (shared chrome: nav/mega-menu, cart drawer, footer)
│   │   ├── page.tsx        # homepage — CMS sections (force-dynamic: admin edits appear instantly)
│   │   ├── shop/ product/[slug]/ cart/ checkout/ confirmation/ wishlist/
│   │   ├── account/ login/ collections/ new/ best/
│   │   ├── about/ contact/ faq/ [page]/ (policies) 
│   ├── admin/              # admin console (own dark layout, session-guarded)
│   │   ├── login/ dashboard/ orders/[number]/ products/[sku]/ customers/[id]/
│   │   ├── content/ checkout-cms/ discounts/ shipping/ media/ settings/ audit/
│   ├── api/
│   │   ├── quote/                  # server-side pricing engine (single source of truth)
│   │   ├── orders/                 # order placement (multipart, proof upload, transactional stock)
│   │   ├── proof/[file]/           # payment proofs — admin-only access
│   │   ├── auth/                   # customer register/login/forgot/reset/profile/password
│   │   ├── admin/                  # admin auth, orders, products, customers, content, commerce, media, password, export
│   │   ├── media/[file]/ newsletter/ contact/ product-by-sku/ wishlist-products/
│   ├── sitemap.ts robots.ts not-found.tsx layout.tsx (self-hosted fonts)
├── components/             # site-chrome, home-hero, product-card, motion primitives, admin shell…
├── lib/
│   ├── db.ts               # Prisma singleton
│   ├── pricing.ts          # quoteCart() — recomputes every total server-side, ignores client prices
│   ├── auth.ts             # bcrypt + JWT cookies (customer/admin), in-memory rate limiting
│   ├── settings.ts         # typed Setting table access (nothing hardcoded)
│   ├── cms.ts              # sections/pages/serialization helpers
│   ├── admin-guard.ts      # role capability map (owner/manager/staff)
│   └── cart-store.ts       # Zustand cart (stores only sku/variant/qty — never prices)
└── prisma/ schema.prisma seed.ts
```

**Key invariant:** the client never computes money. `quoteCart()` and `placeOrder` re-validate prices, stock, coupons, discounts and shipping from the database on every request; client-submitted price fields are discarded.

---

## 4. Security Model

| Concern | Implementation |
|---|---|
| Passwords | bcrypt (cost 10) for admins & customers |
| Sessions | JWT in httpOnly, SameSite=Lax cookies (secure in production), 14-day expiry |
| Brute force | 5 failed logins → 10-min lockout per identifier (customer & admin) |
| Admin routes | Server-side session guard in the layout + capability checks in every API |
| Role access | owner (all) / manager (no settings/export) / staff (orders, products, media only) |
| Prices & totals | Always recomputed by `/api/quote` + `/api/orders` from DB |
| Payment status | Never accepted from clients; verification is an admin-only API action |
| Uploads | MIME whitelist + 5MB cap + magic-byte (JPEG/PNG/WebP) verification |
| Payment proofs | Stored outside `public/`; served only via admin-authenticated `/api/proof/` |
| XSS | React escaping everywhere; no dangerouslySetInnerHTML except trusted JSON-LD |
| Audit | Logins (success/fail), orders, payment decisions, product/content/settings changes |

---

## 5. Production Deployment

### Database: SQLite → PostgreSQL
1. In `prisma/schema.prisma` change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL="postgresql://user:pass@host:5432/rehsa?schema=public"` in `.env`.
3. `npx prisma db push && npm run db:seed`.
4. (Optional) add `mode: "insensitive"` to the city match in `src/lib/pricing.ts` (noted inline) for case-insensitive city lookup.

> Use Neon, Supabase, RDS, or any managed Postgres. Enable automated backups on the provider.

### App: Vercel (or any Node host)
```bash
vercel            # import the project, set env vars, deploy
```
Environment variables for production:

```env
DATABASE_URL="postgresql://…"      # your Postgres connection string
AUTH_SECRET="$(openssl rand -hex 32)"
NEXT_PUBLIC_SITE_URL="https://your-domain.com"
UPLOAD_DIR="uploads"               # NOTE: see below for serverless caveat
```

**Uploads on serverless:** proofs and media are written to the local `uploads/` directory, which is ephemeral on Vercel/Lambda. For production, swap the two `writeFile` calls (`src/app/api/orders/route.ts`, `src/app/api/admin/media/route.ts`) and the two `readFile` calls (`proof/[file]`, `media/[file]`) for S3/R2/Cloudinary — the validation logic stays as-is. Or deploy to any persistent Node host (Railway, Render, Fly.io, VPS) where local disk works out of the box.

### Post-deploy checklist
- Change the owner and staff passwords.
- Update Settings (brand, WhatsApp, Easypaisa number, socials).
- Review Shipping zones and Checkout CMS content.
- Verify `https://your-domain.com/sitemap.xml` and `/robots.txt`.

---

## 6. QA Results (this exact build)

All checks run against the production build (`next build && next start`) via API tests and headless Chrome:

| Suite | Result |
|---|---|
| Storefront pages (20 routes + sitemap/robots/404) | **PASS** |
| Pricing engine (subtotal, shipping, advance discount, coupons, stock clamps, price-manipulation immunity, Quetta COD block) | **PASS** |
| COD order end-to-end (API + browser UI → confirmation) | **PASS** |
| Easypaisa flow (proof required, fake image rejected by magic bytes, order placed, admin verify → auto-confirm, double-verify blocked) | **PASS** |
| Proof privacy (401 unauthenticated, 200 admin) | **PASS** |
| Admin auth (login, wrong password, rate-limit lockout, guarded pages 307) | **PASS** |
| Order status flow (shipped → delivered with COD collection) | **PASS** |
| Customers (register, duplicate block, wrong password, login, account page) | **PASS** |
| Newsletter + contact | **PASS** |
| Staff role restrictions (blocked from content/export, allowed on products) | **PASS** |
| Product CRUD via API + storefront reflection (create → live page, price change → quote) | **PASS** |
| CMS → storefront reflection (Easypaisa number, advance discount 10%→15%, section hide/restore — immediate) | **PASS** |
| XSS safety (script-tag order names escaped in admin) | **PASS** |
| Responsive (1440px + 375px, zero horizontal scroll on all pages) | **PASS** |

Bugs found and fixed during QA: `next/font/google` unreachable at build time → self-hosted fonts; static homepage caching blocked CMS edits → `force-dynamic`; announcement bar/marquee 10px overflow at 375px → `overflow-x: clip`; admin table overflow → min-width chain; rate-limit test locking real accounts → test uses throwaway identifier.

---

## 7. Honest Notes

- **Seeded content is demo material** — 20 products with prices, campaign imagery (sourced from public web image search), placeholder Easypaisa number (`0345-0000000`) and contacts. Everything is editable in the CMS; replace imagery via the Media Library.
- **Email sending is not configured** (no SMTP provider in this environment). The password-reset flow returns the code in-app for now — wire an email provider at the marked spot in `src/app/api/auth/route.ts`. Order notifications follow the same event points (`placeOrder` / order events).
- **WhatsApp** is integration-ready (configurable number, deep links at checkout/help/float/admin) but no Business API calls are made.
- Rate limiting is in-memory (per-instance). For multi-instance deployments, back it with Redis.

---

*Palette: Soft Blush `#F5E9E6` · Dusty Rose `#D9B8B0` · Rose Taupe `#C49A8B` · Champagne Gold `#C5A46D` · Deep Mocha `#49332F`. Typography: Cormorant Garamond + Jost (self-hosted).*
