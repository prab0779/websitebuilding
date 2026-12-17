# Project memory

## Product intent & audience

- Public website for an AoT:R game community: item **Value List** (pricing with rarity, demand, trends), Home, Trade Calculator, Trade Ads (create/browse), Value Changes, FAQ, legal pages; Viz/Scrolls as in-app currencies; Discord login for posting trade ads.
- Admin dashboard exists as a separate surface with its own dark-gold theme.
- Audience: players of the associated game.

## Brand personality & voice

- Anime-inspired but restrained — "not overly cartoonish"; **paper-cutout aesthetic** reinterpreted for the AoT:R theme, applied site-wide to all public pages.
- Authenticity matters: prefer real game assets over emojis or generic icon-library stand-ins for game-specific imagery.

## Visual design & UX direction

- **Shared cutout token module** (`src/lib` design tokens) feeds every public page — restyles happen in one place.
- System: warm paper background (#faf6eb), near-black ink (#100f12), signal red primary accents, gold reserved for active/verdict states; Anton for display/headings, Archivo Black for numbers/emphasis.
- Hand-pasted look: deterministic per-item tilts, gold washi-tape corners, hard offset ink/red shadows, halftone grain; white paper rows/cards.
- Components: pasted paper navbar (active links as gold stamped tags), paper-framed hero, paper grid trade calculator slots with FAIR TRADE/YOU WIN/YOU LOSE stamps and skewed balance bar, tilting ad cards with paper item chips, green/red trend stamps, tilted rarity stamp badges, dashed cut-line filter panel, tilted paper modal with black header bar.
- **Game-asset icon system**: shared component renders actual game assets from `public/` — Mask.png (Viz), Scroll.png (Scrolls), Gem.png (Gems), Prestige.png (Prestige) — original aspect ratios, never recoloured/distorted. Flame kept for demand, arrows for trends.
- Interactions: hover straighten/lift with growing red shadow, skewed paper-lift buttons, subtle springy motion, reduced-motion respected. Gradients/glows/shiny-text deliberately removed.
- Responsive stacking retained across pages.

## Decisions, constraints & rationale

- Site-wide restyle for public pages only; **admin dashboard and admin-related pages fully off-limits** — its dark-gold theme and styles (`aotr-background`, `pixelated`, `gold-letter`, `animate-fade-in`) preserved intact.
- Preserve all features, backend logic, database calls, routes, and ad slots; credentials/secrets referenced only in repo/Vercel settings, never stored here.
- Emoji/generic-icon replacement via a single shared component so future asset swaps are one-line changes; calculator's Gold Tax uses a coin symbol since no gold asset exists in `public/`.
- Earlier cleanup: 19 dead files removed, obsolete dark-gold public CSS and gradients removed, 3 unused packages dropped. Kept utility classes: admin set plus `slider-animation`, `scrollbar-thin`, `no-arrows`.
- Anti-framing safeguard (window.top breakout) kept, fails silently on SecurityError.
- **GitHub Pages deployment (existing, subpath)**: Vite `base: /websitebuilding/`; BrowserRouter basename from `import.meta.env.BASE_URL`; SPA fallback via 404. Only `deploy.yml` remains in workflows. Repo secrets `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` required in GitHub settings (user-side).
- **Vercel deployment (prepared, user deploys manually)**: Bolt lacks a Vercel integration (only Netlify built in). Added `vercel.json` with an SPA rewrite so direct links/refreshes on routes work; Vite auto-detected. Steps given to user: import repo on Vercel, add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` as project env vars (values never stored here), redeploy, then connect domain in Settings → Domains. No code/design/db changes otherwise.
- Pre-existing lint warnings in admin/infra files intentionally left alone.

## Open questions & assumptions

- No gold asset in `public/` — if user adds one (e.g. `public/Gold.png`), wire into calculator Gold Tax and anywhere else gold appears.
- **Hosting split unresolved**: GitHub Pages serves at `aotrvalue.com/websitebuilding/` while Vercel would serve at domain root. If the user points the domain at Vercel, the Pages workflow should likely be disabled to avoid a competing copy. Assume Pages stays active until user confirms.
- Unverified: whether Supabase env vars get added in Vercel settings before first deploy; whether the first Vercel deploy succeeds.
- Earlier GitHub Actions run after push unverified; design/database/functionality assumed unchanged by deploy fixes.