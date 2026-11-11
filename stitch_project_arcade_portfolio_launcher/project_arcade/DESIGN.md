---
name: Project Arcade
colors:
  surface: '#10131a'
  surface-dim: '#10131a'
  surface-bright: '#363941'
  surface-container-lowest: '#0b0e15'
  surface-container-low: '#191c23'
  surface-container: '#1d2027'
  surface-container-high: '#272a31'
  surface-container-highest: '#32353c'
  on-surface: '#e0e2ec'
  on-surface-variant: '#bfc8d0'
  inverse-surface: '#e0e2ec'
  inverse-on-surface: '#2d3038'
  outline: '#89929a'
  outline-variant: '#3f484f'
  surface-tint: '#82cfff'
  primary: '#a1d9ff'
  on-primary: '#00344b'
  primary-container: '#66c0f4'
  on-primary-container: '#004d6c'
  inverse-primary: '#00658d'
  secondary: '#9dcaff'
  on-secondary: '#003257'
  secondary-container: '#0098f7'
  on-secondary-container: '#002e50'
  tertiary: '#b5e227'
  on-tertiary: '#283500'
  tertiary-container: '#9bc500'
  on-tertiary-container: '#3c4e00'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#c6e7ff'
  primary-fixed-dim: '#82cfff'
  on-primary-fixed: '#001e2d'
  on-primary-fixed-variant: '#004c6b'
  secondary-fixed: '#d0e4ff'
  secondary-fixed-dim: '#9dcaff'
  on-secondary-fixed: '#001d35'
  on-secondary-fixed-variant: '#00497b'
  tertiary-fixed: '#c5f33a'
  tertiary-fixed-dim: '#aad615'
  on-tertiary-fixed: '#161f00'
  on-tertiary-fixed-variant: '#3b4d00'
  background: '#10131a'
  on-background: '#e0e2ec'
  surface-variant: '#32353c'
typography:
  display-lg:
    fontFamily: Space Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: 0em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: 0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.04em
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.06em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.08em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

The design system establishes a high-performance, gaming-launcher aesthetic engineered specifically for an elite developer portfolio. Rooted in the visual lineage of digital game distribution platforms and tactical mission interfaces, the experience feels industrial, responsive, and authoritative. It speaks directly to engineering leaders, technical recruiters, and collaborators who respect systemic craft, performance optimization, and deep digital immersion.

The design movement bridges **Cybernetic Utility** and **Tactical Skeuomorphism**. Rather than generic flat dashboards, the interface uses dense structural panels, recessed surface tiers, metallic sub-borders, and high-frequency telemetry readouts. Sharp directional lighting and electric cyan accents guide attention across complex interactive showcases, project repositories, and technical benchmarks, transforming standard portfolio items into playable showcase modules.

## Colors

The palette is engineered for prolonged visual immersion under zero-ambient-light conditions.

- **Background & Canvas (`#171A21`)**: Deep industrial slate-navy anchor. Acts as the zero-plane for all viewport activity.
- **Panels & Structures (`#1B2838`, `#1F2F44`, `#2A475E`)**: Layered container surfaces providing strict architectural boundaries between navigation zones, media viewports, and metadata sidebars.
- **Primary Accent (`#66C0F4`)**: Electric cyan-blue inspired by classic digital game stores. Used exclusively for active focus targets, primary calls-to-action, active download/view states, and critical navigation items.
- **Secondary Accent (`#1A9FFF`)**: High-energy vivid blue for interactive states, hover halos, and secondary badges.
- **Tertiary Accent (`#A4D007`)**: High-visibility lime/cyber green reserved for production-ready status pills ('Released', 'Live Demo', 'Passing CI').
- **Neutrals & Typography**: Crisp signal white (`#FFFFFF`) for primary headings, calibrated slate (`#C7D5E0`) for active body copy, and muted low-glare slate (`#8F98A0`) for technical telemetry, timestamps, and secondary captions.

## Typography

The type hierarchy employs a strict functional separation between editorial command, human narrative, and machine telemetry:

- **Display & Headlines (`Space Grotesk`)**: Technical, mechanical, and geometric. Headings should be styled uppercase when used in system labels, hero section titles, and modal headers. Optical kerning tightens readability across uppercase headlines.
- **Narrative & System Body (`Inter`)**: High-legibility neutral workhorse. Applied to project synopses, engineering challenges, architecture breakdown, and release logs.
- **Telemetry, Metrics & Badges (`JetBrains Mono`)**: Strict monospaced tabular presentation. Every metric (test coverage percentages, memory latency, Git commit hashes, release dates, and rarity chips) leverages this font to reinforce precision terminal instrumentation.

## Layout & Spacing

The structural layout mirrors client-side game launchers with a unified top-level telemetry bar, an optional collateral navigation rail, and a high-density primary grid viewport.

- **Desktop Layout (≥1024px)**: 12-column dynamic fluid grid locked to a maximum centered canvas of 1440px. The interface utilizes a 24px (`gutter-desktop`) inter-card gap and a fixed 40px (`margin-desktop`) viewport margin to preserve structural containment.
- **Tablet Layout (768px - 1023px)**: 8-column layout with 16px (`gutter`) gutters and 24px margins. Navigation drawers collapse into a responsive sub-header menu.
- **Mobile Layout (<768px)**: 4-column layout with single-column capsule card stacks, 16px margins, and sticky bottom telemetry triggers.
- **Spacing Rhythm**: Component internals adhere strictly to 4px/8px increments. Compact metadata strips leverage `space-xs` and `space-sm`, standard card padding requires `space-md` to `space-lg`, and major structural component separations default to `space-xl`.

## Elevation & Depth

Visual depth is achieved through structural container stratification rather than diffuse natural drop shadows:

- **Base Layer (`#171A21`)**: The master viewport shell. Holds universal backdrop textures and subtle radial glows.
- **Panel Layer (`#1B2838`)**: Primary organizational sections (library carousels, detailed project splitters). Outlined with subtle 1px inset borders (`#2A475E` at 40% opacity).
- **Surface Elevation (`#1F2F44`)**: Interactive capsule cards and telemetry modules. Uses an inner 1px bevel border highlight on the top edge (`rgba(255, 255, 255, 0.08)`) and a darker 1px drop edge (`rgba(0, 0, 0, 0.4)`).
- **Hover & Active Halos**: Focused cards and active interactive widgets generate an intense, focused cyber glow: `0 0 16px rgba(102, 192, 244, 0.35), 0 0 1px #66C0F4`.
- **Modals & Overlays**: Stacked at the highest z-index backed by a heavy background dimming filter (`rgba(11, 14, 18, 0.85)` with a 12px backdrop blur).

## Shapes

The shape system adopts a disciplined industrial geometry (`roundedness: 1`). 

- Standard component containers, input fields, badges, and tactical buttons use a controlled `4px` (`0.25rem`) corner radius.
- Larger game capsule viewports and modal panels scale to `8px` (`0.5rem`).
- Rounded pill forms are strictly avoided for major containers to prevent casual softening of the tactical aesthetic; pills are reserved solely for high-frequency status markers (`6px` max rounding).
- Outer card frames feature 1px structural framing lines that echo mechanical device bezels and HUD instrumentation.

## Components

### Buttons
- **Primary ("Launch / Play")**: Solid `#66C0F4` background with `#171A21` bold Space Grotesk text. On hover, background shifts to `#1A9FFF` accompanied by a cyan perimeter glow and a subtle `translateY(-1px)` lift.
- **Secondary ("Inspect Repo")**: `#1F2F44` background, `#66C0F4` border (1px), white typography. On hover: border brightens to `#66C0F4`, background brightens to `#2A475E`.
- **Ghost / Tool Bar**: Transparent background, `#8F98A0` text and icons. Hover triggers `#1F2F44` backdrop fill with crisp white text.

### Capsule Cards (Project Display)
- Aspect-ratio locked (16:9 hero capsule or 4:5 poster card).
- Base state: Deep slate gradient background (`#1B2838` to `#171A21`), 1px muted border (`#2A475E`).
- Hover state: Immediate cyan border spotlight (`#66C0F4`), image scale transition (`1.03`), and footer telemetry overlay activation.
- Card Footer: Houses repository metrics (commits, stars, build status) in monospaced format.

### Status Pills & Rarity Badges
- **Status Pills**: Compact, uppercase `label-sm` chips.
  - *Released*: `#A4D007` text with `rgba(164, 208, 7, 0.15)` background and 1px border.
  - *In Development*: `#66C0F4` text with `rgba(102, 192, 244, 0.15)` background.
  - *Deprecated / Archived*: `#8F98A0` text with `rgba(143, 152, 160, 0.15)` background.
- **Rarity Tags**: Indicate project scale and complexity:
  - *Legendary (Full Stack / Architecture)*: Vibrant gold border with animated gradient glimmer.
  - *Epic (Core Engine / System)*: Deep electric violet border with ambient purple glow.
  - *Rare (Module / Utility)*: Electric cyan border.

### Telemetry Rating System (Impact Stars)
- Custom tactical glyphs (hexagonal stars or chevron diamonds).
- Unfilled state: `#2A475E`; filled state: `#66C0F4` with an ambient glow indicator.

### Launcher Navigation Header
- Fixed upper deck with frosted dark backing (`#171A21` at 92% opacity with blur).
- Category tabs styled after game launcher libraries: STORE (Featured Work), LIBRARY (All Repositories), COMMUNITY (Articles/Writing), PROFILE (About/Resume). Active tab is denoted by a persistent 2px bottom cyan line indicator.
- Right rail contains personal profile capsule with avatar, active status beacon ("In-IDE: Building Rust Engine"), and dynamic system clock.

### Input & Filter Fields
- Background set to deep recessed slate (`#13171D`), inset border 1px (`#2A475E`).
- Active/focused state: 1px border `#66C0F4` with subtle cyan internal glow. Monospaced placeholder text in `#8F98A0`.