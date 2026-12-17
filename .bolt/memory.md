# Project memory

## Product intent & audience

- Web app is a game item **Value List** page (item pricing/values with rarity, demand, trends) with Viz/Scrolls as in-app currencies; hosted statically on GitHub Pages.
- Audience: players of the associated game checking item values; no confirmed niche beyond that.

## Brand personality & voice

- Anime-inspired but restrained — "not overly cartoonish"; latest direction is a **paper-cutout aesthetic** adapted from the Cutout UI project (github.com/finktheartist/cutout), reinterpreted for the AoT:R theme rather than copying its radio-station branding.

## Visual design & UX direction

- **Cutout / paper-collage system** (replaces prior Cel Shading direction for this page): warm paper background (#faf6eb), near-black ink (#100f12), signal red primary accents, gold reserved for active states.
- Typography: Anton for uppercase display/headings/labels, Archivo Black for numbers/emphasis (fonts Cutout ships).
- Hand-pasted look: panels/rows carry small deterministic tilts (unique per item); gold washi-tape corner details; hard offset ink/red shadows; halftone dot-grain texture on page and masthead.
- Components: white paper item rows with hard ink shadows; skewed/tilted rarity stamp badges (red Mythic, gold Legendary, purple Epic, blue Rare, green Uncommon, gray Common); ink-outlined search highlighting red with hard red shadow on focus; filter area as dashed "cut line" panel; Viz/Scrolls toggle as paper tags with gold-stamped active tag; skewed blocky demand bars (green/amber/red); trend labels as tilted stamps (rising vs falling tilt directions); details modal as tilted paper card with black header bar, gold-shadowed art box, alternating tile tilts.
- Interactions: rows straighten and lift on hover with growing red shadow; buttons use skewed shapes with paper-lift hover; springy hand-made motion, reduced-motion respected, kept subtle per "not overly cartoonish".
- Responsive stacking behavior carried over from previous design.

## Decisions, constraints & rationale

- Redesign applies only to the Value List page; backend, database, authentication (references kept in `.bolt/prompt`-governed secure storage only), calculations, item data, other pages, navigation, and ad slot are off-limits.
- All functionality retained (filters, sorting, currency math, pagination, modal) — visual restyle only; build verified.
- Cutout palette/type studied from actual source + live gallery, not invented; gold strictly for active states per Cutout's color discipline.
- Design direction intentionally supersedes the earlier Cel Shading system for this page; user preference remains "beautiful, not cookie cutter" and restrained cartoonishness.
- App uses a clickjacking/anti-framing safeguard (window.top breakout) needed for GitHub Pages; wrapped to fail silently on SecurityError so the sandboxed preview frame doesn't break.

## Open questions & assumptions

- Tilt intensity untested visually by the assistant — user asked to verify rows/toggle; tilts can be flattened on request.
- Assume GitHub Pages remains the deployment target; revisit anti-framing code if hosting changes.
- Scope of Cutout rollout to other pages or navigation not requested; prior Cel Shading nav question now moot unless user re-raises styling consistency.