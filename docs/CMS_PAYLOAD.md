# Dodail Studio (Payload CMS), Phase 3 notes

## Decision record
- **Payload 3.97.0** (MIT), verified from the npm registry. Peer range requires **Next.js ≥ 16.4.5** (and React ≥ 19.3.1 for `@payloadcms/ui`).
- The public site is on Next 16.4.3 and is live. Upgrading it inside this change would add risk, so the CMS is a **separate app in `cms/`** (own `package.json`, port 3001, Next 16.5.3). Both can later be merged or kept apart (`cms.dodail.com` + `www.dodail.com`).
- The public site will read published content through Payload's REST API (with revalidation); drafts are shown through Live Preview/preview links.
- Final URL `/admin` on the main domain is a Phase 9 routing task (reverse proxy or merge). Today the CMS lives at `http://localhost:3001/admin`; the existing custom admin on the main site is untouched.

## What exists
| Area | Implementation |
|---|---|
| Collections | Users (9 roles), Media (focal point, MIME allow-list), Pages (blocks, drafts, autosave, versions, scheduled publish, live preview), Posts, Categories, Authors, Products, Projects |
| Globals | Header (nav + announcement), Footer, Site settings (offices per market, currencies) |
| Blocks | Hero, Text+image, Feature grid, Statistics (requires source note), Process, FAQ, CTA, Contact form. No raw HTML/JS; links are validated; colour/spacing limited to approved steps |
| Security | Role-based access on every collection; server-side `enforcePublishRole` hook (editors can save drafts, only Content Manager/Administrator/Super Admin can publish); 5 failed logins lock 15 min; 8h sessions; roles field editable by admins only; CORS/CSRF allow-lists; security headers |
| SEO / AEO / GEO | Shared `seo` group: title, description, canonical, noindex, Open Graph, schema type, concise answer, key questions, sources |
| Markets | `markets` multi-select (India/USA/UAE) on content |
| Branding | `custom.scss` maps Payload variables to Dodail tokens (dark navy default + light theme), orange AA primary buttons, Dodail logo/emblem, branded login + dashboard intro, reduced-motion support, focus rings |
| Database | Postgres when `DATABASE_URL` is set, otherwise local SQLite file `cms/dev.db` (gitignored). **Never use the local file for staging/production.** |

## Not done yet (tracked)
- Public site is not yet reading from Payload (Phase 4). Live Preview URLs assume the public site exposes preview mode.
- Approval workflow ("Submit for approval" state) and comparison UI: Payload's version diff exists; an explicit approval status is still to add.
- MFA (TOTP) is not provided by Payload core; to be added in the security phase.
- Visual click-to-edit (inline editing on the preview) needs the public site integration; Live Preview refresh works once Phase 4 lands.
- CRM, integrations, dashboards: Phases 5 to 7. Dashboard shows no metrics until real data exists.
- Brand fonts (Poppins/Sora) not loaded; admin uses the system font stack.
- Dependency build scripts (`sharp`, `esbuild`) were not approved; image resizing should be verified on upload (`pnpm approve-builds` if needed).
