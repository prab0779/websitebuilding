import React from "react";
import { Coins } from "lucide-react";

// Actual game assets from /public. Gold has no asset yet, so it falls back to
// the coin glyph.
const ASSETS: Record<string, string | null> = {
  viz: "/Mask.png",
  scroll: "/Scroll.png",
  prestige: "/Prestige.png",
  gem: "/Gem.png",
  gold: null,
};

export type GameIconName = keyof typeof ASSETS;

interface GameIconProps {
  name: GameIconName;
  size?: number;
  style?: React.CSSProperties;
}

export const GameIcon: React.FC<GameIconProps> = ({ name, size = 15, style }) => {
  const src = ASSETS[name];
  if (!src) return <Coins size={size} strokeWidth={2.5} style={style} />;

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        display: "inline-block",
        flexShrink: 0,
        verticalAlign: "middle",
        ...style,
      }}
    />
  );
};
