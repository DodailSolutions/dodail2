# Dodail Platform 2.0 — Initial Audit (Phase 0 / Phase 1)

Date: 2026-12-20 · Scope: repository at `dodail2-main` (code inspected directly).
**Not verified:** live sites `dodail.com` / `dodail.in` (no network access in this session — to be crawled in a networked session; URL inventory below comes from the repo's own redirect/route tables). Runtime behaviour of Supabase production (no credentials available). No `.git` directory exists in this working copy, so history and backups cannot be checked; `TASK.md` states the service-role key is in git history (commit 5529439).

## 1. Existing architecture

| Layer | Finding |
|---|---|
| Framework | Next.js 16.4.3 (App Router, webpack), React 19.3, TypeScript, Tailwind v4, pnpm 10, Node 24 |
| Visual | three.js/R3F particle scene, framer-motion, lucide. Navy/orange (`#FA5B0F`), light/dark theme |
| Data | Supabase (Postgres + RLS) **plus local JSON file fallbacks** (`crm-store.json`, `cms-store.json`, `booking-store.json`, `content-store.json`, …) |
| Auth | Single env-based admin (`ADMIN_EMAIL`/`ADMIN_PASSWORD`/`ADMIN_SESSION_SECRET`), signed session cookie; verified in `src/proxy.ts` for `/admin` and non-public `/api` |
| CMS | Custom: `pages`, `page_revisions`, `blog_posts`, `global_settings`, `media_assets`, `scheduled_jobs`, `audit_logs`, `site_content`, `site_content_revisions`; block renderer `DynamicBlockRenderer`; admin under `/admin/cms/*` |
| CRM | Custom: leads, companies, deals, activities, pipeline, merge/import/export APIs — **stored in a JSON file, not Supabase** (no CRM migration exists) |
| Other | AI assistant "Gita" (RAG), booking + Razorpay/Stripe checkout & webhook, Google Sheets/Calendar, social publishing (Meta/LinkedIn *publishing*), automation workflows, SEO tools, sitemaps (split), `llms.txt`, 410-Gone handling for old WordPress spam URLs |
| Deploy | Vercel from `main`; no `vercel.json`, no CI (`.github` absent) |

```mermaid
flowchart LR
  V[Visitor] --> P[Next.js public pages]
  A[Admin cookie] --> AD[/admin panel/]
  P --> C[content/*.ts static defaults]
  P --> SB[(Supabase CMS tables)]
  AD --> API[/api/cms, crm, seo, social, automation/]
  API --> SB
  API --> JSON[(local JSON stores)]
  P --> LS[/api/leads/submit/] --> JSON
```

## 2. Feature status

**Working (by code inspection, not yet runtime-tested):** public marketing site, services/industries/work/case-study/blog routes, 410/redirect handling, admin login with throttle, page/blog/global/media CMS APIs with revisions + revert, lead submit, CRM CRUD/merge/import/export, kanban pipeline page, Sheets sync, booking checkout with HMAC-verified webhook, split sitemaps, robots, OG image.

**Broken / at risk**
- CMS tables not migrated in production (`TASK.md` §1) — CMS edits don't persist there.
- CRM data lives in `crm-store.json`: on Vercel's read-only/ephemeral filesystem leads would be **lost or fail to write**. Seed data (`Apex Healthcare Clinics`, `Skyline Properties`) is fabricated demo content inside the CRM store — violates the "no fabricated data" rule if it reaches production.
- Content gate (`check-content.js`) unconfirmed on Vercel.

**Missing vs. brief:** Payload CMS; PostgreSQL schema for CRM; multi-user auth/roles/MFA; draft/publish approval workflow with Live Preview and click-to-edit; Products & Platforms module (only a static `/products` page); portfolio as editable records with galleries/verified results; testimonials/FAQs/services/industries as DB entities (currently TS files in `src/content`); tasks, conversations/messages, campaigns, calendar; Meta/Instagram/LinkedIn **lead** ingestion + signed webhooks, token encryption, idempotency, retry queue; WhatsApp/Email; GA4 + Search Console; automation engine with execution history/queues; backups; Playwright/Vitest suites (only `verify-routes.js`); CI/CD; 3-market content model.

## 3. UI/UX
Strong, distinct brand (HQ artwork, particle scene) — **preserve**. Known issues from `TASK.md`: white on `#FA5B0F` is ~2.8:1 (fails AA for normal text); hero text hidden until hydration (LCP risk); unverified tablet/landscape/keyboard/screen-reader passes; fonts named but not loaded; ~824 KB gzip client JS. Admin UI is functional but not yet enterprise-grade (no responsive-table or permission-aware UI).

## 4. SEO
Positives: metadata helpers, schema helpers, split sitemaps, robots, llms.txt, redirects, 410 policy. Gaps: SEO fields not centrally editable per page/record; redirects stored via API/JSON (verify persistence); no Product/Person/LocalBusiness validation; no AEO/GEO fields; no hreflang (fine until multilingual); no GSC/GA4 integration; no broken-link crawler; no country pages.

## 5. Security issues (priority order)
1. **Single shared admin credential**, no per-user identity, no roles, no MFA, no session revocation; audit logs cannot attribute to a person.
2. **Authorisation is coarse**: proxy gates "logged in or not"; no server-side per-role checks.
3. **Brute-force throttle is in-memory per instance** (ineffective on serverless); same for any rate limiting.
4. Service-role key reportedly leaked in git history → **rotate** (owner action).
5. `/api/ai/chat`, `/api/leads/submit`, booking endpoints are public: need Zod validation, rate limiting, bot protection, consent capture (verify).
6. `dangerouslySetInnerHTML` used in 5 files (`DynamicBlockRenderer`, `BlogPostPage`, `StructuredData`, `faq`, `services`) — JSON-LD uses are fine; `DynamicBlockRenderer`/`BlogPostPage` must be confirmed to sanitize (`lib/cms/sanitize.ts` exists — verify coverage).
7. RLS: public read policies are present; writes service-role only (good). No RLS/schema for CRM at all.
8. No CSP / security headers confirmed in `next.config.ts` (review), no dependency audit in CI (`pnpm audit` blocked here).
9. `.env.example` contains realistic-looking sample values (service-account key stub, spreadsheet ID) — replace with obvious placeholders.

## 6. Performance
Per `TASK.md`: client JS ≈ 824 KB gzip, three.js ≈ 236 KB lazy; hero LCP blocked by hydration animation; scroll-frame DOM queries; 639 KB avatar images. No Lighthouse baseline recorded yet — first task is to measure.

## 7. Database concerns
No relational CRM; no foreign keys between CMS entities and content in TS files; no migrations tooling beyond hand SQL; no backup/restore procedure; JSON stores risk data loss and race conditions; no external-ID/idempotency columns.

## 8. Key decision — Payload CMS vs. existing custom CMS (needs your approval)
The brief prefers Payload but says "do not force unnecessary migrations" and "never overwrite working features". Options:

| | A. Adopt Payload (Postgres) alongside Next | B. Evolve current Supabase CMS |
|---|---|---|
| Gives you | Drafts/versions/Live Preview/RBAC/MFA-adjacent auth/media/admin UI out of the box | Zero migration of working pages; keep Supabase |
| Cost | Large: new DB (Payload needs its own Postgres adapter; can use Supabase Postgres), rewrite of `/admin` CMS, content migration | Must hand-build drafts, preview, roles, MFA, page-builder editor — a lot of custom, security-sensitive code |
| Risk | Next 16 / React 19.3 compatibility must be verified against Payload's current release before committing | Reinventing auth is the larger security risk |

**Recommendation: A**, as a *new* `payload` app module on the same Postgres, with the CRM as dedicated SQL tables (Drizzle/Payload-managed), migrating content page by page behind feature flags, existing routes/URLs untouched until each page is verified. **Gate: verify Payload's supported Next.js version first** (spike, no production changes).

## 9. Proposed architecture
```mermaid
flowchart TB
  subgraph Next[Next.js App Router]
    PUB[Public site SSR + ISR] 
    ADM[/admin: Payload admin + CRM views/]
    API[Route handlers: webhooks, forms, integrations]
  end
  PUB --> PAY[Payload Local API]
  ADM --> PAY
  PAY --> PG[(PostgreSQL)]
  API --> CRM[CRM domain services] --> PG
  API --> Q[Queue: jobs table or Redis] --> W[Workers: automation, retries]
  PAY --> S3[(S3 media)]
  API --> EXT[Meta / LinkedIn / Google / WhatsApp official APIs]
```
Modules (`src/modules/{cms,crm,integrations,seo,analytics}`) with separate schemas and service boundaries; secrets server-only; tokens AES-GCM encrypted with key from env/secret manager.

## 10. Feature dependency map
Auth/roles/audit → (CMS drafts & publishing, CRM, Integrations) · Postgres schema + migrations → (CRM, queue, integrations tokens) · Queue + idempotency → (webhooks, automation, retries) · CMS content models → (page migration, products, portfolio, SEO fields) · Website forms → CRM leads → automation → notifications · Google OAuth → GSC/GA4 dashboards · Meta/LinkedIn app review (external, weeks) → social lead ingestion.

## 11. Migration risks and rollback
- Take a Supabase backup + export of all tables and JSON stores **before** any migration; verify restore into a scratch project.
- Additive migrations only in Phase 1–2 (new tables); no drops. Each migration has a down script.
- Content migrates per page behind a flag (`cms_source = static|db`), static content stays as fallback → instant rollback by flag.
- Preserve URLs: current redirect map + 410 policy retained; crawl-diff of sitemap before/after.
- Staging project required before production touches.

## 12. Implementation priorities
**P0 (owner actions):** rotate service-role key; run existing migrations; set admin env vars; provide staging Supabase/Postgres; confirm Payload decision; provide Meta/LinkedIn/Google developer-app access.
**P0 (engineering):** move CRM off JSON to Postgres with migration; remove fabricated seed data; durable rate limiting; per-user auth + RBAC + audit; baseline tests (Vitest + Playwright) and CI.
**P1:** Payload spike & integration; design-system document; products/portfolio models; SEO fields; forms → CRM with UTM/consent.
**P2:** integrations (Meta → Google → LinkedIn → WhatsApp), automation engine, dashboards, 3-market content.
**P3:** deployment hardening, backups, monitoring.

## 13. Open items for design references
Hallmark, Astryx, Hairline, UnsLOP and the 21st.dev MCP have not yet been verified (identity, licence, maintenance). Per the brief, nothing will be installed until verified; the 21st MCP needs an API key from you.

## 14. Risks
Payload/Next 16 compatibility; Meta/LinkedIn approval lead times; scope (this is a multi-month programme); live-site content not yet audited; no git history in this copy.
