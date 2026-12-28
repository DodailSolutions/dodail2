# Dodail Design System (v2, Phase 2)

Living reference page (dev only): `/dev/design-system`. Principles and anti-slop checklist: `DESIGN_SYSTEM_ASSESSMENT.md`.

## Tokens (`src/app/globals.css`)
Existing semantic tokens (`--bg`, `--surface`, `--fg`, `--border`, `--brand`, light/dark) are **unchanged**. Phase 2 adds, additively:

| Group | Tokens |
|---|---|
| Type | `--text-xs … --text-3xl` (fluid, mobile-capped at 44px) |
| Spacing | `--space-1 … --space-16` (4px grid) |
| Radius / elevation | `--radius-sm/md/lg`, `--shadow-1/2` |
| Motion | `--ease-out`, `--dur-fast/base/slow` (global reduced-motion rule already in place) |
| Interaction | `--focus-ring`, `--touch-target` (44px) |
| Status | `--danger --success --warning --info` |
| Accent | `--accent-fill` (#FA5B0F), `--accent-fill-strong` (#C2410C, white text ≥ 4.5:1) |

## Components (`src/components/ui`)
Existing: Button, Card, Badge, SectionHeader. New: `Field/Input/Textarea/Select` (label + hint + error wiring, `aria-invalid`, `aria-describedby`), `DataTable` (real table ≥768px, labelled cards below), `Alert` (`role=alert|status`).

## Open decision
`Button` primary still uses `#FA5B0F` with white text (~2.8:1). Switching fills to `--accent-fill-strong` is a one-line change but alters the brand look, so it is **waiting for owner approval**.

## Not done in Phase 2 (deliberately)
- Fonts: CSS names Poppins/Sora but they are not loaded. Needs a decision (load via `next/font`, or drop names). Not changed so the live look stays identical.
- No third-party UI library installed: licences/repos from the vetting table are still unverified.
- Admin shell restyle: depends on Payload decision (Phase 3).
