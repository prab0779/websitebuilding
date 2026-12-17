# Project memory

## Product intent & audience

- Web app is a game item **Value List** page (item pricing/values with rarity, demand, trends) with Viz/Scrolls as in-app currencies; hosted statically on GitHub Pages.
- Audience: players of the associated game checking item values; no confirmed niche beyond that.

## Brand personality & voice

- Anime-inspired but restrained — cel-animation aesthetic applied seriously, "not overly cartoonish" per user preference.

## Visual design & UX direction

- Design system: StyleKit **Cel Shading** — warm cel-white backgrounds, white panels with 3px ink-black borders, flat color fills (no gradients/blur), hard offset shadows, sharp corners (only badges use full pill radius per spec), Inter 700/900, uppercase headings with tight letter-spacing, tilted yellow "title card" hero treatment.
- Components: ink-outlined search (aqua highlight + hard aqua shadow on focus), filters in an "Advanced filters" collapsible with flat red Clear button, flat yellow active-state toggle buttons (Viz/Scrolls) with squash-press click animation, item rows as shadowed panels with ink-framed art, flat rarity badges (red Mythic, yellow Legendary, purple Epic, blue Rare, green Uncommon, gray Common), blocky demand meter bars (green/yellow/red), trend pill badges, flat yellow pagination buttons, details modal with yellow header + ink-framed stat tiles.
- Responsive: table collapses to stacked cards on small screens.
- Do not overdo cartoonish effects; keep anime look cohesive across surfaces.

## Decisions, constraints & rationale

- Redesign applies only to the Value List page; backend, database, authentication, calculations, item data, other pages, and ad slot are off-limits.
- Table structure, item info, and functionality (filters, sorting, currency math, pagination, modal) must be retained — visual restyle only.
- App uses a clickjacking/anti-framing safeguard (window.top breakout) needed for GitHub Pages; wrapped to fail silently on SecurityError so the sandboxed preview frame doesn't break.
- StyleKit linter flags the pill badges, but Cel Shading spec explicitly allows full-round badges as the sole corner exception — kept, with rationale documented.
- Inter font was added for the design system's typography.

## Open questions & assumptions

- User asked for navigation restyling, but assistant left the navigation header unchanged — clarify whether nav needs the Cel Shading treatment in a follow-up.
- Assume GitHub Pages remains the deployment target; revisit anti-framing code if hosting changes.
- Scope of design-system rollout to other pages (if any) not yet requested.