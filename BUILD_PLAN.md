# PROJECT ARCADE — Merged Build Plan (Plan × Stitch Design)

> **Purpose:** This is the operative build plan for the portfolio. It merges two authorities:
>
> | Authority | File | Role |
> |---|---|---|
> | **Functional spec** | `cj_project_portfolio_plan.md` | Architecture, hard constraints (§0), content model (§5), phases (§20), DoD (§23). **Wins all conflicts** except the design decisions below. |
> | **Visual spec** | `stitch_project_arcade_portfolio_launcher/` (4 HTML+PNG screens + `project_arcade/DESIGN.md`) | Layout, composition, color/type/component DNA. **Wins all visual/aesthetic questions.** |
>
> This document only records where the two differ, how Stitch screens map onto the build, and the conversion rules. Anything not covered here = follow the original plan unchanged.

---

## 0. Decisions (settled with owner — do not re-litigate)

| # | Question | Decision | Original plan said |
|---|---|---|---|
| D1 | Heading font | **Space Grotesk** everywhere (display + headlines) | Rajdhani/Orbitron (§2) |
| D2 | Project artwork | **Deterministic gradient/SVG placeholders** — no downloaded/hotlinked art. The fallback-cover generator IS the seed art for all 8 seed projects. | Fallback covers only for missing images (§5.4) |
| D3 | Repo layout | **App lives at repo root** (`Portfolio/`) — `content/`, `src/`, `scripts/`, Stitch folder and plan docs all in one repo | `project-arcade/` root (§3) |
| D4 | Icons | **lucide-react** (+ inline SVG for GitHub/LinkedIn brand marks). Material Symbols webfont from Stitch is **not** used. | lucide-react (§2) — unchanged, but see §4 below for mapping |
| D5 | Steam theme values | **Adopt Stitch DESIGN.md palette** for the Steam theme (see §2 table) instead of the plan's §6.1 hex values; token *names* stay exactly as §6.1 specifies | §6.1 hex table |

Everything else in the original plan stands: static export, JSON-driven content, GitHub Pages, 3 themes, a11y/perf budgets, phases 0–10.

---

## 1. Stitch screen → route/component map

```
stitch_project_arcade_portfolio_launcher/
├─ project_arcade/DESIGN.md                      → design DNA (read first in Phase 1)
├─ project_arcade_store_home/code.html + .png    → src/app/page.tsx            (Home)
├─ project_arcade_game_library/…                 → src/app/projects/page.tsx   (Library)
├─ project_arcade_game_detail_ai_incident_analyzer/… → src/app/projects/[slug]/page.tsx (Detail)
└─ project_arcade_engineer_profile_about/…       → src/app/about/page.tsx      (Profile)
```

### 1.1 Store Home → `/` (plan §9)

| Stitch section (in order) | Plan section | Target component | Notes |
|---|---|---|---|
| Telemetry top bar (logo, STORE/LIBRARY/PROFILE/CO-OP, ⌘K, STEAM/CYBER/XBOX, RESUME, avatar) | §8.1 Navbar | `layout/Navbar.tsx` | Already matches plan exactly. Keep the 2px cyan active-tab underline (`layoutId`). |
| "PLAYER ONE READY" hero + headline + CTA cluster + LIVE RUNTIME ticker | §9.1 Hero | `home/Hero.tsx` | Copy comes from `profile.json`. Ticker = `profile.nowPlaying`. |
| Gamer profile card (avatar, L6 rank, XP bar, spec matrix) | §9.1 avatar chip (extended) | `home/ProfileCard.tsx` | **Schema extension:** add optional `rank`, `xp: { current, max, nextLabel }`, `loadout: {label, value}[]` to `profile.json`. All optional with sensible defaults; XP derived from `yearsExperience` if absent. |
| Stat strip (8+ GAMES / 6 YRS / 24+ TECH / 100+ PRs) | §9.7 Stats Dashboard (compact variant) | `home/StatStrip.tsx` | Numbers computed/derived per §5.4; never hardcoded. |
| FEATURED & RECOMMENDED carousel (main banner + right "UPCOMING IN QUEUE" list) | §9.2 Featured Carousel | `home/FeaturedCarousel.tsx` | Stitch's queue rail = plan's desktop layout. Hover-preview, autoplay, pause rules all per §9.2. |
| CHENG GAME LIBRARY grid (8 capsules + "VIEW FULL REPOSITORY CATALOGUE") | §9.3 Library Preview | `home/LibraryPreview.tsx` + `library/GameTile.tsx` | Title text must come from `site.json.sectionTitles.library`, **not** the mockup's literal "CHENG GAME LIBRARY". |
| PERFORMANCE BENCHMARKS block (copy + SVG sparkline) | §9.7 Stats (top-tech chart area) | `home/BenchmarksSection.tsx` | Becomes the "Top technologies" bar chart + stats copy, data-derived from `projects[].tech`. Section toggle via `site.json.sections.stats`. |
| READY TO CO-OP contact block + DIRECT CHANNELS | §9.8 Contact | `home/ContactSection.tsx` | Email/socials from `profile.json`. Form only if `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` set. |
| Footer (SYSTEM READY · GH-PAGES BUILD · socials · TOP) | §8.4 Footer | `layout/Footer.tsx` | |

**Sections in the plan but absent from the Stitch home** (build them using the *About screen's* visual language, in this order between Library Preview and Benchmarks): **Skills & Achievements** (§9.4), **Quest Log / Timeline** (§9.6), **Recent Releases / Activity** (§9.5). Toggleable via `site.json.sections`.

### 1.2 Game Library → `/projects/` (plan §10)

Stitch already implements plan §10 almost 1:1 — sidebar "COLLECTIONS" with counts, "DEPLOY STATUS" checkboxes, "TECH MATRIX" chips, CLEAR ALL FILTERS; toolbar with result count, sort select, **3 view toggles (grid / list / compact)**; card grid; empty state. Map directly:

- `library/LibrarySidebar.tsx`, `library/FilterBar.tsx`, `library/SortMenu.tsx`, `library/LibraryGrid.tsx`, `library/GameTile.tsx`, `library/EmptyState.tsx`
- Card content (status pill, date range + version, title, description, dev-hours, tech chips, LAUNCH button, impact star) = `GameTile` variants shared with home preview.
- Everything filter/search/sort is client-side with URL sync inside `<Suspense>` (§10) — Stitch's vanilla JS (`librarySearchInput`, `collectionsNav`, etc.) is the behavioral reference only.
- Mock library names in the screenshot (NeuralOrchestrator, AetherCloudMesh, …) are **fictional mock data — never ship them**. Seed content = plan §5.9 list.

### 1.3 Game Detail → `/projects/[slug]/` (plan §11)

Stitch layout maps cleanly: breadcrumb + LIVE CLUSTER badge → §11.10; media stage with `01 //` screen labels, prev/next, thumbnail strip → §11.3 gallery + lightbox; right "purchase box" (logo, description, STATUS/ARCHITECTURE/PLAYTIME/IMPACT/DEPLOYMENT rows, category chips, LAUNCH LIVE DEMO / INSPECT REPOSITORY / CASE STUDY buttons, author strip) → §11.2 meta box; 3 metric tiles (80% / 100+ / 20+ hrs) → `metrics` from JSON; ABOUT THIS SYSTEM + pipeline diagram → `longDescription` + achievements; SYSTEM SPECS & STACK sidebar → tech badges; UNLOCKED ACHIEVEMENTS → `achievements`; MORE LIKE THIS → `related`; SESSION ACTIVE bar → prev/next nav.

- The hand-drawn **pipeline workflow diagram** in the mockup: implement as a data-driven CSS/HTML strip fed by an optional `diagram: { steps: [{label, sub}] }` field on the project (new optional schema field); hidden when absent. Do not hardcode steps.
- All meta rows must be omitted when empty (plan §11.2).

### 1.4 Engineer Profile → `/about/` (plan §12)

Sections map 1:1: profile header card (avatar, CHAITANYA.JS, rank/quests/playtime/mana stats, resume + contact buttons) → `about/ProfileHeader`; **CURRENT LOADOUT** → optional `profile.loadout`; **MASTERY SKILL TREE** (4–6 group cards with 5-pip level bars) → `home/SkillTree.tsx` from `skills.json`; **CAMPAIGN QUEST LOG** (ACTIVE/COMPLETED quest cards with dates, summary, LOOT & STACK) → `home/Timeline.tsx` from `timeline.json`; **ACHIEVEMENT SHOWCASE** (rarity chips + trophy progress bar) → `home/Achievements.tsx` from `achievements.json`; **TRANSMIT CO-OP PING** form → `home/ContactSection.tsx` reuse.

---

## 2. Design tokens — Stitch DESIGN.md → plan theme variables (Phase 1)

Token **names** come from plan §6.1; **Steam values** come from Stitch (D5). Cyberpunk/Xbox keep the plan's §6.1 values unchanged.

| Token | Steam (from Stitch DESIGN.md) | Notes |
|---|---|---|
| `--bg` | `#10131a` | Stitch `background`/`surface` (plan said `#171A21`) |
| `--bg-elevated` | `#191c23` | `surface-container-low` |
| `--surface` | `#1d2027` | `surface-container` |
| `--border` | `#3f484f` | `outline-variant` (structural 1px frames) |
| `--accent` | `#66c0f4` | `primary-container` — both specs agree |
| `--accent-2` | `#0098f7` | `secondary-container` (plan said `#1A9FFF`) |
| `--success` / status-live | `#a4d007` (plan) / tertiary `#b5e227` | "Released" pill, live beacons |
| `--text` | `#e0e2ec` | `on-surface` (plan said `#FFFFFF`) |
| `--text-muted` | `#bfc8d0` | `on-surface-variant`; telemetry `#89929a` (`outline`) for the dimmest labels |

Additional Stitch DNA to encode in `globals.css` + Tailwind theme (Phase 1):

- **Type scale:** `display-lg` 48/32px, `headline-lg/md/sm`, `body-lg/md/sm`, `label-lg/md/sm` (JetBrains Mono, letterspaced, uppercase) — port Stitch's `font-*`/`text-*` custom utilities as Tailwind theme entries. Fonts via `next/font/google`: **Space Grotesk** (display), **Inter** (body), **JetBrains Mono** (labels/metrics). (D1)
- **Radii:** default 4px, cards 8px, pills ≤6px only for status markers. No big rounded containers.
- **Depth:** bevel borders — `box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 1px 0 rgba(0,0,0,.4)` on surfaces; hover glow `0 0 16px rgba(102,192,244,.35), 0 0 1px var(--accent)`.
- **Section headers:** `── CATEGORY ──` launcher style with accent bar + right-aligned telemetry caption (as in all 4 screens).
- **Contrast test (plan §6.1) runs against these Stitch values** — if `--text-muted` on `--surface` fails AA, darken/adjust in the Steam theme and note it in `DECISIONS.md`.

---

## 3. Stitch assets: what is kept, what is discarded

| Stitch asset | Disposition |
|---|---|
| DOM structure & layout classes | **Port** — decomposed into React components (stitch-to-react workflow: extract → tokenize → decompose → flag conflicts). |
| `tailwind.config` inline token block | **Port values, not the file** — becomes the Tailwind theme + CSS variables in `globals.css`. Build-time Tailwind (v4, fallback v3.4), never the CDN. |
| Material Symbols webfont | **Discard** → lucide-react (see §4). |
| Google Fonts `<link>` tags | **Discard** → `next/font/google`, self-hosted. |
| `lh3.googleusercontent.com` images (~30) | **Discard entirely** (D2, plan §24.6). See §5 for placeholder art. |
| Hardcoded copy (names, metrics, emails, project text) | **Discard** → extracted into `/content/*.json` (see §6). |
| Inline `<script>` behaviors (carousel, filters, copy-email, ⌘K) | **Rewrite** as React state/effects per plan §9–§11 behavior specs (the plan's a11y rules override the mockup's simple JS). |
| `screen.png` × 4 | **Keep** as visual regression references — screenshot each route at the same widths and diff visually during review. |

---

## 4. Icon mapping (Material Symbols → lucide-react)

Frequent symbols in the exports → one-for-one replacements (use individual imports):

`play_arrow`→`Play`, `download`→`Download`, `terminal`→`Terminal`, `search`→`Search`, `sensors`/`activity`→`Activity`, `military_tech`→`Award`, `memory`→`Cpu`, `cloud_done`→`Cloud`, `verified`→`BadgeCheck`, `menu`→`Menu`, `arrow_forward`/`chevron_right`→`ChevronRight`, `arrow_back`→`ChevronLeft`, `close`→`X`, `filter_list`→`Filter`, `grid_view`→`LayoutGrid`, `list`→`List`, `view_module`→`Grid3x3`, `star`→`Star`, `lock`→`Lock`, `check_circle`→`CheckCircle2`, `rocket_launch`→`Rocket`, `bolt`→`Zap`, `insights`→`BarChart3`, `schedule`→`Clock`, `link`→`Link`, `email`→`Mail`, `github`/`linkedin` → inline SVG brand marks (Lucide dropped brand icons).

Rule: never import the whole library; one icon per import line.

---

## 5. Art pipeline (D2 — gradient/SVG placeholders)

Since no external images may ship, the **fallback generator becomes the primary art system**:

1. **`<CoverArt>` component** (renders inline SVG, deterministic from `slug` + first `categories` color):
   - Steam-capsule composition: layered diagonal gradient (category color → deep slate), subtle grid/scanline pattern at ~6% opacity, noise, large uppercase title (Space Grotesk), small mono "ARCADE" corner tag, status-colored top edge.
   - Variants: `capsule` (460×215), `hero` (1920×620, dimmer, title left), `shot` (1280×720, numbered `01 //` label + caption band), `avatar` (hex frame).
2. **No image files needed for seed content** — every seed project renders intentional art with zero files in `public/projects/<slug>/`. The image-convention loader (§5.4) still applies: if the owner later drops real `cover.webp`/`hero.webp`/`shots/*.webp`, they take priority over the generated art automatically.
3. **Static raster exceptions** (must be real files): `public/og-default.png` (1200×630) and `favicon`/`apple-touch-icon` — generate once with `scripts/optimize-images.mjs` (sharp) or a committed script `scripts/generate-brand-assets.mjs` so no hotlinking occurs.
4. Real screenshots are an **owner TODO** — documented in README §21.9 (placeholders listed via `_todo: "replace"`).

---

## 6. Content extraction (Phase 2 inputs)

Extract mockup copy into seed JSON — then **delete nothing from the plan's §5.9 seed list**; the plan's 8 projects are authoritative. Stitch supplies copy patterns, not extra projects.

| Stitch content | Target file |
|---|---|
| Hero headline/subhead, ticker, profile card, rank/XP/loadout, stat strip numbers, socials, email | `content/profile.json` (+ optional `rank`, `xp`, `loadout` schema fields) |
| Skill tree groups & pips (AI & ML, Cloud & Architecture, Frontend & UI, Automation & Data, …) | `content/skills.json` (6 groups per §5.9) |
| Quest log entries (role/org/dates/summary/stack) | `content/timeline.json` (6+ items) |
| Achievement cards + rarity chips + trophy progress (9, 3 locked) | `content/achievements.json` |
| Section titles ("FEATURED & RECOMMENDED", "CHENG GAME LIBRARY"→customizable, "READY TO CO-OP", nav labels, STEAM/CYBER/XBOX) | `content/site.json` |
| Project cards from home/library/detail (title, tagline, description, dates, tech, metrics, achievements, status) | `content/projects.json` — mapped onto plan §5.9 seed names (AI Incident Analyzer, AI Meeting Bot, Teams Productivity Bot, Azure Monitoring Dashboard, AI RCA Generator, Portfolio Website, Power Platform Approval Suite, Support Knowledge Search). The detail screen's copy for *AI Incident Analyzer* maps directly. |
| Library-screen fictional projects (NeuralOrchestrator, AetherCloudMesh, PixelForge, SentinelFlow, ChromaGraph, OmniCLI, FortressCore, SyncForge, PulseTelemetry, KubeLens, SynapseOS, BeaconPay) | **Discard** (mock-only). One of them can be reused as the hidden 4-field minimal example if desired. |

**Forbidden in `/src`:** any project title/slug, the mockup emails (`chaitanya.builds@gmail.com`, `chaitanya@arcade.dev`), and stat numbers — all must come through the content loader (plan §5.7 CI grep check applies).

---

## 7. Revised phase sequence (plan §20 + Stitch conversion)

Same 11 phases, same acceptance criteria — with Stitch work folded in:

| Phase | Stitch integration |
|---|---|
| **0 Scaffolding** | Move plan's structure to **repo root** (D3). Keep the Stitch folder + plan docs in-repo (excluded from export). |
| **1 Design system & shell** | Read `project_arcade/DESIGN.md` first. Port tokens per §2 above; build Navbar/TabBar/Footer from `store_home` top bar + footer. Visual check vs `store_home/screen.png` header/footer at 360/768/1280/1920. |
| **2 JSON content layer** | Seed JSON per §6. Add optional schema fields (`profile.rank/xp/loadout`, `project.diagram`) — all optional, documented. |
| **3 Hero, GameTile, Library Preview** | Convert `store_home` hero + profile card + stat strip + capsule grid. Art = `<CoverArt>` (§5). |
| **4 Featured Carousel** | Convert `store_home` FEATURED & RECOMMENDED block (queue rail = desktop layout). |
| **5 Library page** | Convert `game_library` screen wholesale (it already matches §10). |
| **6 Project detail** | Convert `game_detail` screen. Pipeline diagram per §1.3. |
| **7 Skills/Timeline/Stats/Activity/Contact/About** | Convert `engineer_profile_about` screen; reuse its SkillTree/Timeline/Achievements components on Home per §1.1. |
| **8 Polish** | ⌘K palette already hinted in Stitch nav (`LAUNCH COMMAND ⌘K`) — build plan §8.3. |
| **9 SEO/A11y/Perf** | Unchanged. Add: visual diff of each route vs its `screen.png`; confirm no `lh3.googleusercontent` / `cdn.tailwindcss` / `fonts.googleapis` requests remain in the built site (grep `out/`). |
| **10 CI/CD/Tests/Docs** | Unchanged (plan §14, §21). README notes placeholders (D2) and the Stitch reference folder. |

**Per-phase conversion workflow** (from the stitch-to-react skill): extract structure from `code.html` → map tokens to theme vars → decompose into `src/components/{layout,home,library,project,about,ui}/` → flag conflicts (this doc already resolves font, icons, colors, images, copy) → build → visual compare with `screen.png` → lint/typecheck/build → commit.

---

## 8. Conflict log (resolved — recorded for `DECISIONS.md` at build start)

| Conflict | Resolution |
|---|---|
| Rajdhani/Orbitron (plan) vs Space Grotesk (Stitch) | **Space Grotesk** (D1) |
| Steam hex values differ between plan §6.1 and DESIGN.md | **Stitch values** for Steam theme; plan values kept for Cyberpunk/Xbox (D5) |
| Material Symbols (Stitch) vs lucide-react (plan) | **lucide-react** + inline brand SVGs (D4, §4 mapping) |
| Hotlinked aida images (Stitch) vs no-hotlink rule (plan §24.6) | **Deterministic SVG/gradient art** (D2, §5) |
| Stitch mock project names vs plan §5.9 seed list | **Plan's seed list**; Stitch copy patterns mapped onto it (§6) |
| Stitch home lacks skills/timeline/activity sections | **Build them** from About-screen visual language (§1.1) |
| Stitch has XP/rank/loadout; plan's `profile.json` doesn't | **Optional schema extensions** with defaults (§1.1) — never required fields |
| Stitch library has 3 view modes; plan §10 says Grid/List/Compact | **Same thing** — implement all three |

---

## 9. Definition of Done

Unchanged from plan §23, plus:

- [ ] Each of the 4 routes visually matches its Stitch `screen.png` at 1280px (modulo placeholder art per D2).
- [ ] Built `out/` contains **zero** references to `lh3.googleusercontent.com`, `cdn.tailwindcss.com`, or `fonts.googleapis.com`.
- [ ] `DECISIONS.md` exists containing §8 above.
- [ ] Seed content includes none of the fictional library mockup project names.
