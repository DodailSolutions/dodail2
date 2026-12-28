# Dodail Platform 2.0 — Phase 8 QA & Readiness Report

Date: 2026-12-20

## 1. Automated Builds, Type-Check & Lint
- **Root Type-Check (`pnpm exec tsc --noEmit`)**: PASS (0 errors).
- **Dodail Studio CMS (`pnpm --dir cms run generate:types && pnpm --dir cms run typecheck`)**: PASS (0 errors).
- **CMS Production Build (`PAYLOAD_SECRET=test-build-secret pnpm --dir cms run build`)**: PASS (compiled cleanly; fails intentionally if `PAYLOAD_SECRET` is missing in production).
- **Root Production Build (`pnpm build`)**: PASS (113 routes generated; `scripts/check-content.js` passed with 51 SEO length/word-count warnings). Re-run after final responsive/a11y edits.
- **Route & Integrity Check (`pnpm test` / `scripts/verify-routes.js`)**: PASS (28 routes/files, brand assets, `prefers-reduced-motion`, `:focus-visible`, anti-spam check).
- **Legacy Readiness Script (`pnpm run test:readiness`)**: FAIL on `src/app/sitemap.ts` (`ENOENT`, replaced by `src/app/sitemap.xml/route.ts` + 5 child sitemaps) and outdated redirect/robots string checks. Needs updating if retained.

## 2. Security, RBAC & Cryptography Tests
- **Unauthenticated main CRM (`GET /api/crm/leads/`)**: `401 Unauthorized`.
- **Unauthenticated Dodail Studio CRM & Integrations (`GET :3002/api/leads`, `GET :3002/api/integrations`)**: `403 Forbidden`.
- **Draft Isolation**: `/test-page` without `?preview=1` returns `404`; `/test-page?preview=1` returns `200` with preview banner (server-only `x-dodail-preview` header).
- **Webhook Guards**: `POST /api/integrations/webhooks/meta_lead_ads/` without configured secret returns `503`; unknown provider returns `404`.
- **Node Security Unit Assertions**: PASS — AES-256-GCM `encryptToken`/`decryptToken` round-trip, constant-time `verifyMetaSignature` / `verifyHmacSignature` (rejects tampered/null signatures), `isSafeUrl` (blocks `javascript:` and `//` protocol-relative URLs).
- **Security Headers (`http://localhost:3000/`)**: Verified `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.

## 3. Public Site Route & Responsive QA (`http://localhost:3000`)
- **24-Route HTTP Sweep**: 22/24 returned `200` (`/`, `/about/`, `/services/`, `/services/*`, `/industries/`, `/industries/*`, `/products/`, `/work/`, `/blog/`, `/consultation/`, `/contact/`, `/faq/`, `/privacy-policy/`, `/terms-of-use/`, `/robots.txt`, `/llms.txt`, `/api/health/`). `/case-studies/` returned `404` (no published case studies); `/sitemap.xml` hit the 15s curl timeout on that sweep after returning `200` in Phase 7.
- **Responsive & Accessibility QA (320px / 768px / 1440px on `/`, `/products/`, `/contact/`, `/work/`)**:
  - Zero horizontal overflow across all 4 pages at all 3 widths.
  - Main `H1` visible at all widths.
  - **Issues found & fixed in this session:**
    - `products/page.tsx`: removed nested `<main>` inside `<main>` and added `whitespace-nowrap` on status pills.
    - `MobileTabBar.tsx`: adjusted label sizing/padding so `"WhatsApp"` no longer truncates to `"WhatsA..."` at 320px.
    - `contact/page.tsx`: reordered DOM so keyboard Tab enters the contact form before Direct Channels on mobile/tablet.
    - `Navbar.tsx`: aligned `"Solutions Private Limited"` typography/color to match `"Dodail"`.
    - `AIChatLauncher.tsx`: unified into one theme-aware floating dock (`Gita · AI Solutions Specialist` + `Talk to Gita`), fixed `new Date()` hydration risk, added `Escape` close, added `history` to chat requests, and added `sizes` to avatar `<Image>` tags.
  - **Known remaining dev-mode / minor items:** Next.js dev indicator (`"1 Insight"`) overlaps the bottom-left `"Home"` link in dev only; on 320px short screens the collapsed Gita pill sits near bottom-right content.

## 4. Dodail Studio Admin Modules (`http://localhost:3002/admin`)
Logged in as `dev-admin@dodail.test` (`Super Admin`) and verified **18/18 modules** return HTTP 200 with 0 console/network errors:
- Website: `Pages`, `Redirects`, `Header`, `Footer`
- Content: `Posts`, `Categories`, `Authors`, `Media`
- Products & Portfolio: `Products`, `Projects`
- CRM: `Companies`, `Leads`, `Deals`, `Tasks`, `Activities`
- Settings: `Users`, `Integrations`, `Site settings`

## 5. Pre-Push / Phase 9 Owner Checklist
1. Rotate the leaked Supabase service-role key and set production/staging env vars (`PAYLOAD_SECRET`, `DATABASE_URL`, `INTEGRATION_ENCRYPTION_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`).
2. Run all SQL migrations in `supabase/migrations/` (including `20261220000000_phase_05_crm.sql` and `20261220000100_phase_06_integrations.sql`) against staging first, after taking a verified backup.
3. Upgrade Next.js `16.4.3` in the root app (per Next.js security advisory) and decide on `Button` AA orange (`#C2410C` vs `#FA5B0F`) and `Poppins`/`Sora` font loading.
4. Connect live OAuth credentials (Meta, LinkedIn, Google Search Console, GA4, WhatsApp) to move integrations from `disconnected` / `pending_approval` to `connected`.
