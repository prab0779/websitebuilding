# Project memory

## Product intent & audience

- Web application intended for production deployment, currently hosted via GitHub Pages (static hosting).
- Audience: general web users; no specific niche confirmed yet.

## Brand personality & voice

- Not yet established beyond the general quality bar in `.bolt/prompt`.

## Visual design & UX direction

- Stack: Vite + React, JSX, Tailwind CSS, lucide-react icons (per `.bolt/prompt` — no additional UI/icon packages unless requested).
- No concrete palette, typography, or layout system captured yet.

## Decisions, constraints & rationale

- App includes a clickjacking/anti-framing safeguard at startup (frames `window.top` breakout) — required for GitHub Pages deployment but incompatible with framed preview environments.
  - Resolution: wrapped so it fails silently when the browser blocks framing escape (SecurityError); live-site behavior unchanged.
- Preview environment runs the app inside a sandboxed frame — startup code must tolerate blocked cross-frame navigation.

## Open questions & assumptions

- Assumes the anti-framing code is still needed for the final deployment target (GitHub Pages); confirm if hosting changes.
- Exact product features, branding, and audience details not yet provided.