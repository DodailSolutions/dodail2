# Architecture, Data Model, Migration & Backlog (Phase 1)

See `INITIAL_AUDIT.md` for the current-state findings. This is the proposed target and the plan to get there without breaking production.

## 1. Decisions
| Decision | Choice | Status |
|---|---|---|
| CMS | Payload CMS on Postgres, adopted incrementally; current Supabase CMS stays live until each page migrates | **Pending: Payload/Next 16 compatibility spike + your approval** |
| Database | One Postgres (Supabase Postgres is acceptable; Payload connects with its Postgres adapter). CRM = hand-written SQL migrations, separate `crm` schema | Proposed |
| Queue | Postgres-backed job table (`FOR UPDATE SKIP LOCKED`) first; Redis only if volume justifies | Proposed |
| Auth | Payload auth for staff (per-user, roles, MFA via TOTP plugin/custom) replacing the env-based single admin | Proposed |
| Validation | Zod on every route handler | Proposed |
| Tests | Vitest (unit/integration), Playwright (e2e), CI on every PR | Proposed |

## 2. Module boundaries
`src/modules/{cms,crm,integrations,seo,analytics,auth}` — each owns its tables, services and route handlers; modules talk through service interfaces, never each other's tables. Public site reads through a `content` service (CMS-backed with static fallback during migration).

## 3. Data model (relational, PK uuid, `created_at/updated_at`, FKs indexed)
**auth:** users, roles, permissions, role_permissions, user_roles, sessions, mfa_factors, audit_logs(actor_id, action, entity, entity_id, diff, ip, at).
**cms:** pages, page_versions, posts, categories, tags, authors, media, services, industries, products, product_features, product_plans, projects, case_studies, testimonials, faqs, redirects, seo_records(entity_type, entity_id, title, description, canonical, robots, og_*, schema_type, aeo_answer, key_questions, sources), globals (header, footer, announcement), markets(IN/US/AE: currency, contact, locale).
**crm:** companies, contacts, leads(lead_no, contact_id, company_id, source, campaign, landing_page, utm jsonb, consent jsonb, score, priority, status, owner_id, **external_source + external_id UNIQUE**, **idempotency_key UNIQUE**), pipelines, pipeline_stages, deals(stage_id, value, currency, country, service), stage_history, tasks, activities(timeline), conversations, messages(external_id UNIQUE per account), attachments, notes.
**integrations:** integrations, integration_accounts(**tokens encrypted AES-256-GCM**, scopes, status, expires_at), webhook_events(provider, event_id UNIQUE, signature_ok, payload, processed_at), jobs(queue, attempts, run_at, last_error), automation_rules, automation_executions.
Dedup: unique `(external_source, external_id)` + normalized email/phone match → merge candidates, never silent merge.

## 4. Security architecture
See `SECURITY.md`.

## 5. Migration & rollback plan
1. **Before anything:** full Supabase backup + export of existing tables and any JSON stores; restore-test into a scratch project; record in `docs/BACKUPS.md`.
2. **Staging first:** separate Supabase/Postgres project and Vercel environment; no experiments on production.
3. **Additive migrations only** (new tables/columns; no drops/renames in Phases 1–4). Every migration ships a tested `down`.
4. **CRM cut-over:** create tables → one-time importer from `crm-store.json` (skipping the fabricated seed rows `comp-1`, `comp-2`, demo leads) → dual-write behind flag `CRM_BACKEND=json|postgres` → switch → retire JSON.
5. **CMS cut-over:** page-by-page flag `source=static|db`; static content stays as fallback; rollback = flip flag.
6. **URL equity:** snapshot current sitemap + redirect map; automated diff of status codes before/after each release; 410 policy unchanged.
7. Production DB commands require your explicit approval and a verified backup.

## 6. Phased backlog (ordered)
**Phase 1 (now, docs + safe groundwork):** audit ✔, design assessment ✔, this doc ✔, SECURITY.md ✔. *Next code step after approval:* add Vitest/Playwright/CI skeleton and CRM SQL migration (additive, not wired in).
**Phase 2:** tokens + components (`ui/*`), AA orange decision, fonts, hero LCP fix, admin shell.
**Phase 3:** Payload spike → install → collections/globals, drafts, versions, live preview, roles.
**Phase 4:** migrate pages (home → services → industries → products → work → blog → contact).
**Phase 5:** CRM tables, services, kanban, tasks, reports, dedup.
**Phase 6:** forms→CRM, Meta, Instagram, LinkedIn (approval-gated), WhatsApp, Google, email, webhook framework.
**Phase 7:** SEO controls, schema, sitemap/redirects, GSC/GA4, AEO/GEO.
**Phase 8:** security/perf/a11y/e2e. **Phase 9:** staging sign-off, backup, cut-over, monitoring.

## 7. Dependencies and risks
| Dependency / risk | Owner | Impact |
|---|---|---|
| Payload supports Next 16.4 / React 19.3? | Me (spike) | Could force Option B or version pinning |
| Staging Postgres + backups | You | Blocks any DB work |
| Meta app review, LinkedIn Marketing/Lead Sync approval | You (weeks) | Social lead capture can't go live until approved |
| Google OAuth consent screen/verification (GSC, GA4, GBP) | You | Dashboards need it |
| WhatsApp Business Platform account | You | |
| 21st.dev API key | You | MCP component search |
| Key rotation, env vars | You | Security baseline |
| Scope size | Both | Deliver phase by phase with sign-off |
