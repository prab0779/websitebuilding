# Project memory

## Product intent & audience

- Public website for an AoT:R game community: item **Value List** (pricing with rarity, demand, trends), Home, Trade Calculator, Trade Ads (create/browse), Value Changes, FAQ, legal pages; Viz/Scrolls as in-app currencies; Discord login for posting trade ads.
- Admin dashboard exists as a separate surface with its own dark-gold theme.
- Audience: players of the associated game; deployed statically on GitHub Pages.

## Brand personality & voice

- Anime-inspired but restrained — "not overly cartoonish"; **paper-cutout aesthetic** (from github.com/finktheartist/cutout) reinterpreted for the AoT:R theme, now applied site-wide to all public pages.

## Visual design & UX direction

- **Shared cutout token module** (`src/lib` design tokens) now feeds every public page — future restyles happen in one place; ValueListPage was consolidated onto it too.
- System: warm paper background (#faf6eb), near-black ink (#100f12), signal red primary accents, gold reserved for active/verdict states; Anton for display/headings, Archivo Black for numbers/emphasis.
- Hand-pasted look: deterministic per-item tilts, gold washi-tape corners, hard offset ink/red shadows, halftone grain; white paper rows/cards.
- Components: pasted paper navbar (active links as gold stamped tags), paper-framed hero, paper tags for community links, paper grid trade calculator slots with FAIR TRADE/YOU WIN/YOU LOSE stamps and skewed balance bar, tilting ad cards with paper item chips, green/red trend stamps, tilted rarity stamp badges, dashed cut-line filter panel, paper-tag Viz/Scrolls toggle, tilted paper modal with black header bar.
- Interactions: hover straighten/lift with growing red shadow, skewed paper-lift buttons, subtle springy motion, reduced-motion respected. Gradients/glows/shiny-text effects deliberately removed in favor of the paper system.
- Responsive stacking retained across pages.

## Decisions, constraints & rationale

- Site-wide restyle for public pages only; **admin dashboard and admin-related pages fully off-limits** — its dark-gold theme, styles (`aotr-background`, `pixelated`, `gold-letter`, `animate-fade-in`) preserved intact.
- Preserve all features, backend logic, database calls, Discord authentication, routes, and ad slots; authentication references stay in `.bolt/prompt`-governed secure storage only (never store credentials here).
- Cleanup round: deleted 19 dead files (ItemList, ItemFlipGrid, ItemCard, SearchAndFilter, LoginForm, CountUp, useFilteredItems, one-off effect components), removed obsolete dark-gold public CSS, gradients/glows, redundant inline styles, and 3 unused packages. No active functionality removed; build passes.
- Kept utility classes in use: admin set above plus `slider-animation`, `scrollbar-thin`, `no-arrows`.
- Anti-framing safeguard (window.top breakout) for GitHub Pages kept, fails silently on SecurityError for the sandboxed preview.
- Pre-existing lint warnings in admin/infra files intentionally left alone.

## Open questions & assumptions

- Tilt/shadow intensity unverified visually by the assistant across the new pages — tunable on request; tilts can be flattened.
- Assume GitHub Pages stays the deployment target; revisit anti-framing code if hosting changes.
- Cutout styling assumed final for public site; user hasn't asked for further theme changes.