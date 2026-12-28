# Design System Assessment & UI Library Vetting (Phase 1)

## 1. Existing visual language (preserve)
- Brand: navy/dark surface + logo orange `#FA5B0F`; light/dark theme via `ThemeProvider`.
- Signature elements: three.js particle scene, HQ artwork arrival animation, framer-motion sections.
- Primitives present: `src/components/ui/{Button,Card,Badge,SectionHeader}`; homepage-specific `homeUi.tsx`.
- Gaps: no documented tokens (colours/spacing/type live in `globals.css` + ad-hoc classes); fonts named (Poppins/Sora) but not loaded; white-on-orange is ~2.8:1 (fails AA → use deeper orange `#C2410C`-range **for button fills only**, pending your decision); no table/form/dialog/data-viz primitives for admin; admin and public share almost nothing.

## 2. Token plan (to implement in Phase 2)
Three layers in CSS variables: primitive (`--navy-900`, `--orange-500`…) → semantic (`--surface`, `--text`, `--accent`, `--focus`) → component. Type scale (fluid clamp, max ~44px on mobile), 4px spacing grid, 3 radii max, 2 shadows, one motion set (duration 120/200/320ms, 2 easings, all gated by `prefers-reduced-motion`). Separate **public** and **admin** themes sharing tokens; admin is denser and neutral.

## 3. The 10 libraries you listed — vetting status
Findings come from web search summaries only. **Nothing has been installed.** Each needs repo/licence/maintenance confirmation (check `LICENSE`, last commit, npm/registry identity, bundle cost) before adoption; most distribute as shadcn-registry copy-in code, which is safe (we own the source) but still needs a licence check per component.

| # | Library | What it is (reported) | Licence (reported) | Fit for Dodail | Proposed use |
|---|---|---|---|---|---|
| 1 | MotionSites (motionsites.ai/.org) | Animation-heavy site templates + AI prompts/MCP | Commercial/prompts | Inspiration only — template output is the "AI look" we must avoid | Reference, no code |
| 2 | HorizonX (horizonx.so) | Subscription UI kit, motion kits, shaders, MCP | Paid subscription | Overlaps our three.js scene; licence cost | Reference; optional later |
| 3 | Libraries.dev | **Package-dependency tracker, not a UI library** (search ambiguous) | n/a | Not a component source | Use only for dependency/licence checks |
| 4 | Bencho (bencho.dev) | Tweakable React micro-interaction blocks, MCP | Many blocks MIT; Pro paid | Good for polished micro-interactions | Select few blocks for buttons/toggles |
| 5 | BoardUI | React Aria + Tailwind dashboard/AI components, ~100+, charts, MCP | MIT core; Pro paid | **Strong fit for admin/CRM** (tables, forms, charts, accessible primitives) | Primary candidate for admin |
| 6 | beUI (beui.dev) | Motion-focused shadcn-CLI components, reduced-motion aware | MIT; Pro paid | Good for public micro-interactions, kanban/timeline | Candidate |
| 7 | Transitions.dev | CSS transition patterns/skill (Jakub Antalik) | verify (GitHub) | Lightweight CSS, reduced-motion built in — fits perf goals | Candidate for motion tokens |
| 8 | uiarc / Arc UI | Animated React blocks, shadcn CLI, MCP | free core + Pro | Candidate for public sections | Evaluate |
| 9 | Kobra (kobra.systems) | Premium shadcn-compatible, Base UI, motion + sound, 120+ | **Commercial** | Licence cost; sound is off-brand for B2B | Likely skip |
| 10 | EvilCharts | Open-source animated shadcn charts (Recharts/ECharts) | open source (verify) | Good for dashboards (CRM/SEO/revenue) | Candidate for admin charts |

**Recommendation:** admin = shadcn/ui + BoardUI primitives + EvilCharts; public = existing Dodail components + selective Bencho/beUI micro-interactions + Transitions.dev CSS. Skip MotionSites/HorizonX/Kobra as code sources. 21st.dev MCP remains the component search tool (needs your API key).

**Important caveat on "killing AI slop":** libraries don't do this by themselves — most of those listed *are* the popular look. The controls are: tokens, a hard cap on card/gradient/glass usage, one layout rhythm per page, real Dodail content, and a design-review checklist (below).

## 4. Anti-slop review checklist (applied to every PR)
1. No more than one gradient/glow per viewport; no glassmorphism by default.
2. No identical 3-card feature grids repeated on a page; vary structure.
3. Type: max two weights per block; mobile H1 ≤ 40px.
4. Real photography/artwork or none; no stock.
5. Motion only to explain state or hierarchy; all gated by reduced-motion.
6. Contrast AA, visible focus, 44px touch targets.
7. Every section's copy comes from CMS, never invented.

## 5. Layout specs (to build in Phase 2)
Breakpoints 320/375/390/430/768/1024/1280/1440/1920; container max 1200 (public) / fluid (admin); admin: collapsible sidebar ≥1024, bottom sheet nav below; tables → stacked cards <768.
