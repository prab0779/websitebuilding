# Project memory

## Product intent & audience

- Public website for an AoT:R game community: item **Value List** (pricing with rarity, demand, trends), Home, Trade Calculator, Trade Ads (create/browse), Value Changes, FAQ, legal pages; Viz/Scrolls as in-app currencies; Discord login for posting trade ads.
- Admin dashboard exists as a separate surface with its own dark-gold theme.
- Audience: players of the associated game; deployed via GitHub Pages at **subdirectory path `/websitebuilding/`** (custom domain aotrvalue.com serves it there).

## Brand personality & voice

- Anime-inspired but restrained — "not overly cartoonish"; **paper-cutout aesthetic** reinterpreted for the AoT:R theme, applied site-wide to all public pages.
- Authenticity matters: prefer real game assets over emojis or generic icon-library stand-ins for game-specific imagery.

## Visual design & UX direction

- **Shared cutout token module** (`src/lib` design tokens) feeds every public page — restyles happen in one place.
- System: warm paper background (#faf6eb), near-black ink (#100f12), signal red primary accents, gold reserved for active/verdict states; Anton for display/headings, Archivo Black for numbers/emphasis.
- Hand-pasted look: deterministic per-item tilts, gold washi-tape corners, hard offset ink/red shadows, halftone grain; white paper rows/cards.
- Components: pasted paper navbar (active links as gold stamped tags), paper-framed hero, paper grid trade calculator slots with FAIR TRADE/YOU WIN/YOU LOSE stamps and skewed balance bar, tilting ad cards with paper item chips, green/red trend stamps, tilted rarity stamp badges, dashed cut-line filter panel, tilted paper modal with black header bar.
- **Game-asset icon system**: shared component renders actual game assets from `public/` — Mask.png (Viz), Scroll.png (Scrolls), Gem.png (Gems), Prestige.png (Prestige) — used across value list and calculator; original aspect ratios, never recoloured/distorted. Flame kept for demand, arrows for trends.
- Interactions: hover straighten/lift with growing red shadow, skewed paper-lift buttons, subtle springy motion, reduced-motion respected. Gradients/glows/shiny-text deliberately removed.
- Responsive stacking retained across pages.

## Decisions, constraints & rationale

- Site-wide restyle for public pages only; **admin dashboard and admin-related pages fully off-limits** — its dark-gold theme and styles (`aotr-background`, `pixelated`, `gold-letter`, `animate-fade-in`) preserved intact.
- Preserve all features, backend logic, database calls, routes, and ad slots; authentication references stay in `.bolt/prompt`-governed secure storage only (never store credentials here).
- Emoji/generic-icon replacement done via a single shared component so future asset swaps are one-line changes; calculator's Gold Tax uses a coin symbol since no gold asset exists in `public/`.
- Earlier cleanup: 19 dead files removed, obsolete dark-gold public CSS and gradients removed, 3 unused packages dropped. Kept utility classes: admin set plus `slider-animation`, `scrollbar-thin`, `no-arrows`.
- Anti-framing safeguard (window.top breakout) for GitHub Pages kept, fails silently on SecurityError.
- **GitHub Pages subdirectory deployment (fixed)**: blank screen was caused by assets/router built for site root while Pages serves `/websitebuilding/`. Fixes: Vite `base` set to `/websitebuilding/`; BrowserRouter uses `import.meta.env.BASE_URL` as basename; local images/asset paths route through the base; SPA routing + deep-link refresh preserved via built-in 404 fallback. Only `deploy.yml` remains in workflows — redundant `static.yml` and `jekyll-gh-pages.yml` removed. Workflow builds `dist`, asserts correct base path in output, and fails early if Supabase secrets missing.
- Repo secrets `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` must exist in GitHub settings (user-side; values never stored here).
- Pre-existing lint warnings in admin/infra files intentionally left alone.

## Open questions & assumptions

- No gold asset in `public/` — if user adds one (e.g. `public/Gold.png`), wire into calculator Gold Tax and anywhere else gold appears.
- Assume GitHub Pages stays the deployment target at `/websitebuilding/` subpath; revisit base path and anti-framing code if hosting/path changes.
- Needs confirmation: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` secrets are set in the GitHub repo (referenced in workflow, must exist in repo settings).
- Whether the Actions run succeeds after push is unverified; design/database/functionality assumed unchanged by the deploy fix.