# Project Arcade — Portfolio

A static, JSON-driven portfolio built like a game launcher: a Steam-style
library deck, a skill tree, a quest log and switchable themes. **All content
lives in `/content/*.json`** — adding a project never requires touching source
code. Everything is validated at build time; invalid content fails the build
and nothing deploys.

## Commands

```bash
npm run dev           # dev server → http://localhost:3000
npm run build         # static export → out/ (runs content validation first)
npm run lint          # eslint
npm run typecheck     # tsc --noEmit
npm run validate      # validate content/*.json (errors + warnings)
npm run schemas       # regenerate schemas/*.schema.json after schema changes
npm run new:project "My New Project"   # scaffold a project entry + image folder
npm run preview:pages # serve ./out locally the way GitHub Pages will
npm run test:viewports # viewport regression checks
```

## Editing content (no code changes)

Every file in `content/` starts with a `"$schema"` key so VS Code (or any
JSON-Schema editor) autocompletes and inline-validates it.

| File | What it holds |
|---|---|
| `content/projects.json` | **The main file** — all projects (plan §5.4) |
| `content/profile.json` | Name, headline, bio, socials, resume, stats, rank/XP |
| `content/skills.json` | Skill groups + icon/label lookup for tech badges |
| `content/timeline.json` | Career quest log |
| `content/achievements.json` | Profile achievements (unlocked / in progress) |
| `content/activity.json` | Hand-written "Recent Releases" feed |
| `content/site.json` | Default theme, section toggles, nav labels, section titles, SEO |

**Ways to add a project:**

1. **On GitHub:** open `content/projects.json` → pencil icon → add an object →
   *Commit*. Upload images with *Add file → Upload files* into
   `public/projects/<slug>/` (screenshots in `shots/`). The deploy runs
   automatically; if validation fails, the Actions log shows the exact error
   (`✖ content/projects.json → projects[2] ("Teams Bot") → startDate: …`) and
   the live site stays unchanged.
2. **Locally:** `npm run new:project "My New Project"` appends a hidden stub
   entry and creates `public/projects/<slug>/shots/` with an image-size README.
   Fill it in, run `npm run validate && npm run dev`, then set
   `"hidden": false` to publish.

**Minimum viable entry** — four required fields:

```json
{
  "title": "Quick Demo Bot",
  "description": "A minimal entry: only the four required fields are needed.",
  "startDate": "2026-05",
  "tech": ["Node.js"]
}
```

Everything else has a sensible default or is derived (slug from title,
tagline from description, duration, screenshots auto-discovered from
`public/projects/<slug>/shots/`). Set `"hidden": true` to draft a project
without publishing it anywhere.

**Images:** drop `cover|hero|logo.(webp|png|jpg)` into
`public/projects/<slug>/` and screenshots (`01-hero.webp`, `02-….webp`) into
`shots/` — they are picked up automatically. Missing images never break a
page: a deterministic gradient placeholder is generated instead.

## The `_todo` convention

Content lives only in `content/*.json`. An optional `"_todo"` key (allowed by
the schema on any object) marks entries that still need real data. The
catalogue now ships with real data (resume, GitHub, itch.io), so no `_todo`
markers remain — keep this convention for future placeholders:

- `content/profile.json` — email, social URLs, resume PDF, GitHub username
- `content/projects.json` — demo/repo URLs and per-project facts
- `content/timeline.json` — employer/institution names
- Projects ship without screenshots (generated cover art is used)

## Dev-only pages (not in production)

- **`/dev/ui`** — component gallery for `src/components/ui`
- **`/dev/content`** — content loader debug view (all projects, derived
  fields, validation warnings). In production builds it renders a stub with
  no data.

## Validation & schemas

- `src/lib/schemas.ts` is the single source of truth (Zod). Types are
  `z.infer` — never hand-written.
- `npm run validate` runs the same checks as the build: JSON syntax, schema
  violations, duplicate slugs, broken `related`/`activity` references,
  missing image files. Errors fail (exit 1); warnings (unknown `tech`, missing
  screenshots, images > 300 KB, long taglines) print but don't fail.
- `npm run schemas` regenerates `schemas/*.schema.json` — commit the output.

## Deployment

Static export (`output: 'export'`) → GitHub Pages via GitHub Actions.
`NEXT_PUBLIC_BASE_PATH` configures the base path for project pages;
`npm run preview:pages` reproduces the Pages URL structure locally.

See `BUILD_PLAN.md` (architecture), `cj_project_portfolio_plan.md` (functional
spec) and `DECISIONS.md` (decision log D1–D11).
