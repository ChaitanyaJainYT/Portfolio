# DECISIONS.md — Build decision log

Ambiguities resolved during the build (plan §24.4). Source authorities: `cj_project_portfolio_plan.md`
(functional spec) and `stitch_project_arcade_portfolio_launcher/` (visual spec). Full merge context in `BUILD_PLAN.md`.

| # | Decision | Rationale |
|---|---|---|
| D1 | **Headings use Space Grotesk** (not Rajdhani/Orbitron) | Matches the Stitch design DNA the owner approved; Inter for body, JetBrains Mono for telemetry. |
| D2 | **Deterministic gradient/SVG placeholder art** for all seed projects — no downloaded or hotlinked images | Plan §24.6 forbids hotlinking; owner chose generated art over downloads. Real images dropped into `public/projects/<slug>/` later override the generated art automatically. |
| D3 | **App scaffolded at repo root** of `Portfolio/` | Single repo, single GitHub Pages deploy. Stitch exports + plan docs stay in-repo as references (excluded from the export). |
| D4 | **lucide-react icons**; Material Symbols webfont from the mockups is not shipped | Plan §2 dependency-light rule; mapping table in `BUILD_PLAN.md` §4. Brand marks (GitHub/LinkedIn) are inline SVGs. |
| D5 | **Steam theme values taken from Stitch DESIGN.md** (e.g. `--bg: #10131a`, `--text: #e0e2ec`); Cyberpunk/Xbox keep plan §6.1 values | Token *names* stay exactly as plan §6.1 so Tailwind utilities (`bg-bg`, `text-muted`…) are stable; values chosen so the build matches the approved mockups. |
| D6 | **npm instead of pnpm** | Owner's explicit instruction during Phase 0; `package-lock.json` is committed. |
| D7 | **Bottom padding applied to `<body>`** rather than `<main>` | The fixed mobile tab bar also overlaps the footer; padding the body protects both (safe-area aware). |
| D8 | **`profile.json` gains optional `rank`, `xp`, `loadout` fields** (plus optional `project.diagram`) | The Stitch gamer-card/profile sections need them; all optional with defaults, so minimal 4-field entries still validate. |
| D9 | **Section titles adopted from the mockups** (e.g. "Featured & Recommended", "Campaign Quest Log") but stored in `content/site.json` | Looks like the mockups while staying owner-editable without code changes. |
| D10 | **Zod v4 native `z.toJSONSchema`** for `schemas/*.schema.json` instead of the `zod-to-json-schema` package (removed from deps) | Zod 4.6 ships JSON Schema output built in; the third-party converter targets Zod 3 internals. `io: "input"` keeps defaulted fields optional for editors. |
| D11 | **`/dev/*` pages render a data-free stub in production** instead of being excluded from the export | `output: 'export'` has no per-route exclusion; gating on `process.env.NODE_ENV` keeps debug content out of the shipped HTML while preserving the dev workflow. |
| D12 | **Hero follows the mockup's compact proportions** (no forced `100svh`, no scroll chevron) and **GameTile always shows its content below the cover** — hover adds lift/scale/glow only, gated behind `@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)` | Visual spec wins on aesthetics (§0): the Stitch hero is a band, not a full-screen gate, and its capsules keep title/CTA visible at rest. Plan §9.3's hover-reveal overlay would hide content from touch and keyboard users. |
| D13 | **`withBase()` is applied only to `<img src>`-style asset URLs; `next/link` hrefs get the raw path** — and the Navbar resume is wrapped in a `hidden sm:inline-flex` span instead of passing `hidden` as a Button className | `next/link` calls `addBasePath` itself with no idempotency guard (verified in `next/dist/shared/lib/router/utils/add-path-prefix.js`), so prefixed hrefs double under a non-empty `NEXT_PUBLIC_BASE_PATH`. Separately, `cn()` is a plain joiner and Tailwind emits `.inline-flex` after `.hidden`, so the display conflict made the navbar Resume visible at 360px (caught by `npm run test:viewports`). |
