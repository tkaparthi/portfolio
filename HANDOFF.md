# Portfolio Handoff Document — Tushar Kaparthi

Use this document to resume development in a new session or agent instance without losing design decisions, technical constraints, or user preferences.

---

## 1. Owner & Creative Direction

- **Owner**: Tushar Kaparthi — Visual Designer
- **Contact**: `ig@tushar.kaparthi` / Instagram `@tushar.kaparthi`
- **Tone**: Precise, technical, stark, slightly unsettling — measured rather than decorated.
- **Portfolio Sections (4 — 22 real assets grouped into 18 uniform 16:9 slides)**:
  1. `01` — Graphic Design (`/work/graphic-design`, 2024 — 4 slides / 6 images: solo `Heartbeat // Ignition Code`, composite 3-up poster triptych `Always Scout Ahead | Fireside Chat | The GTM Playbook`, solo `Typographic Study 01`, solo `Typographic Study 02`)
  2. `02` — Animations (`/work/animations`, 2026 — 4 slides / 5 MP4 videos: three solo 16:9 clips + composite 2-up square Astra slide `30 by 30 | Scheduled Deliveries Ad`)
  3. `03` — Photography (`/work/photography`, 2024 — 6 slides / 6 landscape 3:2 images)
  4. `04` — Video Editing (`/work/video-editing`, 2025 — 4 slides / 5 MP4 videos: three solo 16:9 Interlinked cuts + composite 2-up square Astra slide `Brand Cut 01 | Brand Cut 02`)

### Visual Rules & Palette Tokens (Strict — Do Not Break)
- **Offset achromatic minimalism (no pure `#000000` or `#FFFFFF`)**: Both extremes are intentionally offset across CSS tokens, HTML viewport `themeColor`, procedural Canvas 2D plates (including the Photography calibration step-wedge clamped to `rgb(18..237)`), and `app/icon.svg`. 1px hairline borders, **zero gradients, zero shadows, zero rounded corners** (`border-radius: 0 !important; box-shadow: none !important` enforced globally in `app/globals.css`).
- **Default polarity — Light Mode (`POL:1`, `data-polarity="light"`)**:
  - `--bg`: `#F2F2F2` (archival off-white canvas)
  - `--surface`: `#E8E8E8` (recessed table headers, drawers, media stages)
  - `--fg`: `#121212` (matte carbon off-black ink)
  - `--muted`: `#565656` (secondary labels & metadata)
  - `--line`: `#C8C8C8` (1px hairline gridlines)
  - `--line-strong`: `#121212` (primary structural dividers)
  - `--accent`: `#FF3B00` (signal highlight — hover states, active indices, focal markers, focus rings)
  - `--accent-fg`: `#121212` (ink on signal-accent surfaces)
  - `--dither-opacity`: `0.1`
- **Inverted polarity — Dark Mode (`POL:0`, `data-polarity="dark"`)**:
  - `--bg`: `#121212` (matte carbon off-black canvas)
  - `--surface`: `#1B1B1B` (elevated dark drawers, table headers, media stages)
  - `--fg`: `#EDEDED` (matte off-white ink)
  - `--muted`: `#989898` (secondary labels & metadata)
  - `--line`: `#2E2E2E` (1px hairline gridlines)
  - `--line-strong`: `#EDEDED` (primary structural dividers)
  - `--accent`: `#FF3B00` (signal highlight preserved across both polarities)
  - `--accent-fg`: `#121212` (ink on signal-accent surfaces)
  - `--dither-opacity`: `0.08`
- **Polarity Persistence & No-Flash Boot**: Toggled instantaneously via `POL:1` / `POL:0` in `SiteShell.tsx`, stored in `localStorage` under `tk_polarity_v2`, and initialized before first paint by the inline `<head>` script in `app/layout.tsx` (defaulting to `'light'`).
- **Subtle Ordered Dither Background (`.bg-dither`)**:
  - Applied to `<main id="main-content">` in `SiteShell.tsx` so it spans `/`, `/about`, and `/work/[slug]` (while sticky `<header>`, `<footer>`, solid `bg-surface` drawers/stages, and `<ProjectPlate>` frames stay crisp and opaque).
  - Implemented in `app/globals.css` using a `pointer-events: none` `::before` layer painted with `background-color: var(--fg)` at `opacity: var(--dither-opacity)` and clipped by a repeating `16px × 16px` inline SVG alpha mask (`shape-rendering="crispEdges"`) encoding an ordered 16×16 Bayer matrix (`B16 < 26`, 26 crisp 1×1px cells per tile). Zero gradients, zero blur, instant polarity inversion, no legibility loss.
- **Typography (max two faces)**: `JetBrains Mono` (`--font-mono`, tabular numerals) and `Inter` (`--font-sans`). `12px–17px` UI & display scale; `15px–16px` body copy with `1.65–1.7` line-height.
- **Motion**: Instant cuts and CSS `steps()` animations only (`signal-flicker`, `scanline-sweep`, `drawer-cut`). Never use soft easing or bouncy transitions. Respect `prefers-reduced-motion`.
- **Layout Logic & Uniform Bounds**: All routes share one outer architectural frame (`max-w-[1440px]`, `min-[1441px]:border-x border-line`) and uniform horizontal padding across header, main content, detail blocks, `/about`, and footer. On `/`, the workspace is split into **two distinct 1px hairline-bordered windows** stacked vertically over the `.bg-dither` canvas (`gap-3 p-3 sm:gap-4 sm:p-4`) filling the viewport height from `<header>` to `<footer>`:
  1. **Top `FILES` Window**: Compact unbroken 4-row index (`01`–`04`, `IDX / TITLE / YEAR / SIGNATURE`) starting on `01 Graphic Design` (`#FF3B00` left accent bar + `bg-surface` active row fill) and slowly auto-cycling (`5000ms` stepped cut, resetting the Display window to slide `01`) until the user selects any row (including the active row) or interacts with the keyboard/Display controls (at which point auto-cycling stops permanently until reload and the static `AUTO` header label clears); rows stay fixed in place without splitting or jumping.
  2. **Bottom `DISPLAY` Window (`flex-1`)**: Pure visual preview with zero descriptions — minimal title bar (`01 — GRAPHIC DESIGN`, active slide counter, `OPEN 01 →` link), full-window `ProjectPlate` (`fillHeight={true}`, `ditherBackdrop={true}`, `object-contain` spanning the full width and available vertical height on both desktop and mobile with `min-h-[220px]`/`md:min-h-[320px]`), and a single slim bottom label + switcher bar (`01` + simple label on left; `← PREV`, numbered `01`–`06` tabs, `NEXT →` on right).
  On `/work/[slug]`, descriptions and metadata prose are also removed so detail views present a full-width featured `16:9` preview (`ditherBackdrop={true}`), simple labels, and a uniform 2-column `16:9` sequence grid. Every media plate preserves uncropped `object-contain` framing with subtle tile labels under multi-up columns and zero layout shift.
- **Active Preview Bayer Backdrop (`components/BayerBackdrop.tsx`)**: Behind uncropped foreground media in the home `DISPLAY` window and `/work/[slug]` primary stage, a low-pixel-count (`160px` wide desktop, `88px` wide mobile, `image-rendering: pixelated`) ordered 8×8 Bayer-dithered `<canvas>` renders the active image, video poster, or proportional side-by-side composite composition in offset palette tones (`#121212` at `0.17` over `#E8E8E8` in Light; `#EDEDED` at `0.15` over `#1B1B1B` in Dark) with in-memory `ImageData` and image caching for instant zero-flicker switching.
- **Procedural Signatures**: Deterministic `FNV-1a` + `xorshift32` hash of `title + year` generating a unique 1D barcode, 2D pixel matrix, and hex digest per project (`lib/signature.ts`).

### Explicitly Removed by User (Do Not Re-Add Unless Asked)
The user intentionally asked to strip nonessential features and filler text:
- **No `/signal` / Signal Lab page** (removed `app/signal/page.tsx`, `components/SignalLab.tsx`, and nav link).
- **No UI Exploration section** (removed `/work/ui-exploration`, its `projects.ts` entry, procedural plate branch, and `public/media/ui-exploration/` folder).
- **No category filter bar or category tags** (removed filter controls, category/discipline columns, and redundant category labels because the four top-level sections themselves are Graphic Design, Animations, Photography, and Video Editing).
- **No sci-fi/HUD telemetry clutter**: no live mouse `X/Y` counter in the header, no blinking status dot, no sticky bottom telemetry bar, no UTC clock, no `IDLE // STANDBY` / `NO ACTIVE SIGNAL` placeholder text, no `ACT` label on the crosshair cursor.
- **No synthetic gadgetry**: no `GRID:0/1` toggle on project pages, no `PARAMETERS // TECHNICAL SPEC` grid, no `REC_XX` / `GEN_PLATE` overlay stamps on visual plates, no `CAPABILITIES` 4-box grid on `/about`.
- **No below-table hover preview**: Removed from `/` now that one tab is always open and spans the full viewport height from header to footer.

---

## 2. Tech Stack & Framework Notes

- **Framework**: Next.js `16.4.6` (App Router, Turbopack)
- **React**: `19.3.0`
- **Styling**: Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Language**: TypeScript `5` (`strict: true`)
- **Canvas**: Native Canvas 2D for generative placeholder plates (zero heavy graphics libraries)
- **Audio**: Native Web Audio API (`lib/sound.ts`), strictly **OFF by default** (`AUD:0` / `AUD:1`)
- **Hosting target**: Vercel (deploy-ready, static prerendering verified)

### Important Next.js 16 & React 19 Constraints in This Repo
1. `next.config.ts` has `cacheComponents: true` and `partialPrefetching: true`.
   - Any dynamic route reading `await params` (such as `app/work/[slug]/page.tsx`) **must** wrap the async content component inside `<Suspense>` to avoid Next.js 16 dev console errors.
   - Keep `AGENTS.md` committed as-is (`next dev` regenerates it if deleted).
   - If you run `npm run build` while `next dev` is running, restart `next dev` (and clear `.next/dev` if CSS edits seem cached in Turbopack dev).
2. ESLint enforces React 19 strict rules (`react-hooks/set-state-in-effect`, `react/jsx-no-comment-textnodes`):
   - Use `useSyncExternalStore` (not `setState` inside `useEffect`) for browser external state (`data-polarity`, `prefers-reduced-motion`, `(pointer: fine)`).
   - Escape literal `//` inside JSX text as `{"//"}` if ever used.

---

## 3. Repository File Map

```
app/
  globals.css                # Offset light/dark tokens, .bg-dither ordered Bayer mask, step animations
  icon.svg                   # Custom off-white/off-black + #FF3B00 barcode favicon
  layout.tsx                 # Inter + JetBrains Mono fonts, no-flash light-default polarity boot script
  not-found.tsx              # Minimal 404 page
  page.tsx                   # Home route -> <IndexTable />
  about/page.tsx             # About route -> <AboutView />
  work/[slug]/page.tsx       # Statically generated project route (generateStaticParams + <Suspense>)

components/
  SystemProvider.tsx         # Polarity (light default / dark), audio toggle, reduced-motion external stores
  SiteShell.tsx              # Sticky top bar (name, 01 INDEX, 02 ABOUT, AUD:0/1, POL:1/0), .bg-dither main, footer
  IndexTable.tsx             # Two-window home layout over .bg-dither: top FILES window (unbroken 4-row index slowly auto-cycling every 5000ms until any user selection/interaction, ↑/↓/Home/End/Enter) + bottom flex-1 DISPLAY window (header bar with OPEN 0X →, full-window ProjectPlate, slim bottom label + switcher bar ←/→ & 1–9, zero descriptions)
  ProjectDetailView.tsx      # Full-width 16:9 primary stage + simple label switcher (←/→ & 1–9 pieces, [/] sections), uniform 2-column sequence grid, Prev/Next nav (zero descriptions)
  ProjectPlate.tsx           # Renders single or multi-item composite slides (<video>/<img>, fillHeight full-window or 16:9 mode, optional BayerBackdrop behind uncropped media, proportional hairline dividers + subtle tile labels, non-overlapping SOUND 1/2 audio toggle, Canvas 2D fallback)
  BayerBackdrop.tsx          # Low-pixel-count ordered 8x8 Bayer-dithered <canvas> backdrop of active image/poster/composite with polarity-aware offset tones and in-memory ImageData cache
  ProceduralSignature.tsx    # Crisp SVG renderer for deterministic barcode + 2D pixel matrix (compact / strip / specimen)
  AboutView.tsx              # Short bio, contact block with copy-to-clipboard, plain indexed Selected list
  RouteTransition.tsx        # 180ms stepped scanline sweep on pathname change (disabled under reduced motion)
  CrosshairCursor.tsx        # Minimal 1px crosshair reticle on fine-pointer desktop only (never hides cursor on touch)

data/
  projects.ts                # Single typed source of truth for SITE_PROFILE and PROJECTS

lib/
  signature.ts               # Deterministic FNV-1a + xorshift32 hash -> barcode bars, 2D matrix, hex digest
  sound.ts                   # Pure Web Audio API micro-click / confirm / polarity synthesizer (OFF by default)

public/media/
  graphic-design/            # 6 Graphic Design JPGs (2:3 posters/covers, 1:1 poster, 16:9 & 4:3 plates)
  animations/                # 5 web-ready H.264/AAC MP4 animations + matching -poster.jpg thumbnails
  photography/               # 6 Photography JPGs (3:2 stills)
  video-editing/             # 5 web-ready H.264/AAC MP4 video edits + matching -poster.jpg thumbnails
```

---

## 4. Adding Real Images & Videos

All content lives in `data/projects.ts` — no component edits are required.

1. Place files inside `public/media/<section>/` (e.g., `public/media/animations/loop-01.mp4` or `public/media/photography/01.webp`).
2. Add `src` to any entry in `PROJECTS[].media` (omit `public` from the path):

```ts
{
  id: "01",
  caption: "Lattice phase lock — linked vector loop",
  alt: "Kinetic lattice animation loop",
  aspect: "16:9",
  src: "/media/animations/loop-01.mp4",
  poster: "/media/animations/loop-01-poster.jpg", // optional for videos
  plateVariant: "animations",
  plateMode: 0,
}
```

- **Auto-detection**: `.mp4`, `.webm`, `.mov`, `.m4v`, `.ogv` render as `<video>` (autoplay muted loop, pauses off-screen via `IntersectionObserver` and under `prefers-reduced-motion`, with minimal `PLAY/PAUSE` and `MUTED/SOUND` controls on non-compact views). Images render lazily (`loading="lazy"`).
- **External URLs**: Set `src` to any `https://...` URL (for videos larger than ~15 MB, host on Cloudflare R2 / Vercel Blob / CDN and add `mediaType: "video"` if the URL lacks a file extension).
- **Fallback**: Leaving `src` undefined automatically renders the project's procedural Canvas 2D visual plate.

---

## 5. Current Status & Verification

- **Branch**: `main` (pushed cleanly to remote).
- **Passing checks**:
  - `npm run lint` — 0 errors, 0 warnings
  - `npx tsc --noEmit` — passes
  - `npm run build` — passes, all 10 routes statically/partially prerendered (`/`, `/about`, `/work/[slug]` for all 4 sections, `/_not-found`, `/icon.svg`)
- **Verified in browser**: Desktop (`1440×900`) and mobile (`390×844`, zero horizontal overflow) in both Light (default `POL:1`) and Dark (`POL:0`) polarities across `/`, `/about`, and `/work/{graphic-design,animations,photography,video-editing}`, confirming offset tokens, ordered Bayer dither mask, red `#FF3B00` accents, inline row expansion, procedural canvas inversion, and zero console/runtime errors.

### Commands

```bash
npm install
npm run dev      # Local dev server (http://localhost:3000; VM preview uses port 43123)
npm run lint     # ESLint (Next.js + React 19 strict rules)
npx tsc --noEmit # TypeScript typecheck
npm run build    # Production build verification
```

---

## 6. Suggested Next Steps

1. **Refine section copy or ordering** in `data/projects.ts` if desired (captions, summaries/statements, roles, tools, credits, bio paragraphs, and the `selectedLedger` list on `/about`).
2. **Add or swap media anytime** by dropping new images/MP4s into `public/media/<section>/` and updating `PROJECTS[].media` in `data/projects.ts`.
3. **Deploy to Vercel** (zero-config Next.js project).

---

## 7. Quick-Start Prompt for a New Instance

Paste this into a new agent session to pick up immediately:

> Read `HANDOFF.md` and `data/projects.ts` first to understand the portfolio architecture, light-default offset palette, Bayer dither background, strict visual rules, and what was intentionally removed. Do not re-add the Signal page or telemetry chrome. Here is what I want to work on next: [describe your next task].
