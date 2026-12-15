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
