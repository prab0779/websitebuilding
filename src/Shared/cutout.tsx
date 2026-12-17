import React from "react";

// Shared Cutout paper-collage design tokens. Single source of truth for every
// public-facing page; ValueListPage, Header, Footer, Home etc. all import these.
export const INK = "#100f12";
export const PAPER = "#faf6eb";
export const PAPER_WARM = "#fffaf0";
export const RED = "#ed0623";
export const GOLD = "#ffe030";
export const FOCUS_BLUE = "#1266de";

export const FONT_DISPLAY = "'Anton', 'Arial Narrow', sans-serif";
export const FONT_HEAVY = "'Archivo Black', Arial, sans-serif";

// Stable tiny rotation per item so elements look hand-pasted but deterministic.
export const tiltFor = (id: string): number => {
  let h = 0;
  for (let n = 0; n < id.length; n++) h = (h * 31 + id.charCodeAt(n)) | 0;
  return ((Math.abs(h) % 30) / 10 - 1.5) * 0.6;
};

// Torn-paper edge (StyleKit collage-art clip-path).
export const TORN =
  "polygon(0% 3%, 5% 0%, 12% 4%, 20% 1%, 28% 3%, 35% 0%, 42% 2%, 50% 0%, 58% 3%, 65% 1%, 72% 4%, 80% 0%, 88% 2%, 95% 0%, 100% 3%, 100% 97%, 95% 100%, 88% 98%, 80% 100%, 72% 97%, 65% 100%, 58% 98%, 50% 100%, 42% 97%, 35% 100%, 28% 98%, 20% 100%, 12% 97%, 5% 100%, 0% 98%)";

// Halftone dot texture, like Cutout's printed-paper backdrop.
export const halftone: React.CSSProperties = {
  backgroundImage: "radial-gradient(currentColor .9px, transparent 1px)",
  backgroundSize: "5px 5px",
};

export const cutoutButton = (
  overrides: React.CSSProperties = {}
): React.CSSProperties => ({
  fontFamily: FONT_HEAVY,
  fontSize: 12,
  color: PAPER_WARM,
  cursor: "pointer",
  padding: "10px 16px",
  border: `2px solid ${INK}`,
  borderRadius: 3,
  background: INK,
  boxShadow: `3px 3px 0 rgba(16,15,18,0.9)`,
  display: "inline-flex",
  gap: 7,
  justifyContent: "center",
  alignItems: "center",
  transform: "skew(-5deg)",
  transition:
    "transform 200ms ease-out, box-shadow 200ms ease-out, background 200ms ease-out",
  ...overrides,
});

// Paper-lift hover physics: lift with a red shadow on hover, settle at rest.
export const paperLift = (
  e: React.MouseEvent<HTMLElement>,
  active: boolean
) => {
  const el = e.currentTarget as HTMLElement;
  if (active) {
    el.style.transform = "translateY(-4px) rotate(-1deg) skew(-5deg)";
    el.style.boxShadow = `6px 6px 0 ${RED}`;
  } else {
    el.style.transform = "skew(-5deg)";
    el.style.boxShadow = `3px 3px 0 rgba(16,15,18,0.9)`;
  }
};

export const WashiTape: React.FC<{ rotate?: number; color?: string; left?: number }> = ({
  rotate = 3,
  color = GOLD,
  left = 28,
}) => (
  <span
    aria-hidden="true"
    style={{
      position: "absolute",
      top: -10,
      left,
      width: 78,
      height: 20,
      transform: `rotate(${rotate}deg)`,
      background: `repeating-linear-gradient(90deg, ${color} 0px, ${color} 3px, rgba(255,255,255,0.35) 3px, rgba(255,255,255,0.35) 6px)`,
      opacity: 0.85,
      boxShadow: `1px 1px 0 rgba(16,15,18,0.25)`,
      zIndex: 2,
    }}
  />
);

// Fixed paper-grain overlay for a page root.
export const PaperGrain: React.FC = () => (
  <div
    aria-hidden="true"
    style={{
      position: "fixed",
      inset: 0,
      pointerEvents: "none",
      color: INK,
      opacity: 0.05,
      ...halftone,
      zIndex: 0,
    }}
  />
);

// Uppercase Anton label used above fields and inside panels.
export const CutoutLabel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <span
    style={{
      fontFamily: FONT_DISPLAY,
      fontSize: 11,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      color: RED,
      ...style,
    }}
  >
    {children}
  </span>
);
