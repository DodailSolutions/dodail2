# Security Plan (Phase 1 — design; controls are to be implemented and tested in later phases)

No system can be guaranteed 100% secure. This is a defence-in-depth plan with measurable controls. Status column: ✔ exists today · ◐ partial · ✘ not yet.

## 1. Authentication
| Control | Status | Plan |
|---|---|---|
| Per-user accounts | ✘ (single env credential) | Payload users; unique login per staff member |
| Password hashing | ✘ (plain compare of env value) | argon2id/scrypt via Payload auth |
| MFA (TOTP) | ✘ | Mandatory for admin roles |
| Session management/revocation | ◐ signed cookie, no revocation | Server-side sessions table, revoke on password change/logout-all |
| Brute-force/rate limit | ◐ in-memory per instance | Durable limiter (Postgres/Redis) per IP + per account |
| Password reset | ✘ | Single-use, expiring tokens |

## 2. Authorisation (RBAC, enforced server-side)
Roles: Super Admin, Administrator, Content Manager, Editor, SEO Manager, Sales Manager, Sales Executive, Project Manager, Analyst. Permissions are checked in service-layer functions and Payload access control, with row-level scoping (e.g. a Sales Executive sees only own leads). Postgres RLS added on CRM tables as a second layer. UI hiding is cosmetic only. Tests: every route × every role matrix, plus cross-user access tests.

## 3. Application security
- Zod validation on all inputs; output encoding by React; no raw HTML from CMS (rich text rendered from a validated AST; existing `lib/cms/sanitize.ts` to be audited — `dangerouslySetInnerHTML` appears in 5 files).
- CSRF: SameSite cookies + origin checks on mutating routes.
- Headers: CSP (nonce-based), HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors; strict CORS allowlist.
- Uploads: MIME sniffing + extension allowlist, size caps, image re-encoding, private bucket with signed URLs, no SVG scripts.
- SSRF: block private/link-local ranges for any server-side fetch (the `SSRF_ENFORCEMENT_ENABLED` env flag exists — verify it is actually implemented).
- Public endpoints (`/api/leads/submit`, `/api/ai/chat`, booking): rate limit, honeypot/bot challenge, payload size caps, consent capture.
- SQL injection: parameterised queries only.

## 4. Integrations & webhooks
Official APIs only; OAuth with PKCE/state; tokens AES-256-GCM encrypted at rest (key from secret manager, rotatable); never sent to browser. Webhooks: HMAC signature verification with constant-time compare (Meta `X-Hub-Signature-256`), reject unsigned, store `event_id` UNIQUE for idempotency, retries with backoff, dead-letter + error log, rate-limit handling, reconnect/disconnect/delete-data controls. An integration is shown as "Active" only after a successful live connection test.

## 5. Data protection
TLS everywhere; encrypted DB at rest (provider); secrets only in env/secret manager; `.env.example` to contain obvious placeholders only; PII minimisation; consent + lawful basis recorded per lead; retention schedule and deletion workflow (DPDP Act India, UAE PDPL, US state laws as applicable — legal review needed); automated backups with **quarterly tested restore**.

## 6. Audit & monitoring
Append-only `audit_logs` with actor, action, entity, diff, IP; admin-visible. Error tracking (Sentry or equivalent), uptime checks on `/api/health`, alerting on auth failures spikes and webhook signature failures.

## 7. Supply chain
Lockfile committed; `pnpm audit` + Dependabot/Renovate in CI (audit endpoint was blocked in this sandbox — run in CI); pin Next.js to patched versions; review of any registry-copied UI code for licence and malicious content before commit.

## 8. Known issues to fix first
1. Rotate leaked Supabase service-role key (owner action).
2. Replace single shared admin credential.
3. Move CRM out of JSON files.
4. Durable rate limiting.
5. Audit `dangerouslySetInnerHTML` usages and CMS sanitiser.
6. Sanitize `.env.example`.

## 9. Security test plan (Phase 8)
Auth flows; role × endpoint matrix; IDOR/cross-user; API abuse/rate limit; upload fuzz; webhook signature/replay/duplicate; dependency scan; OWASP Top 10 checklist; backup restore drill. Results recorded in `docs/QA_REPORT.md`.
