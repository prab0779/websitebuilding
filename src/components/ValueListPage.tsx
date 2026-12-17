import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronLeft,
  ChevronRight,
  X,
  Info,
  Gem,
  Coins,
  Crown,
  Flame,
} from "lucide-react";
import { Item } from "../types/Item";
import { DisplayAd } from "./DisplayAd";
import { getItemImageUrl } from "../lib/supabase";

// Cutout paper-collage direction (Dead Air FM cues) adapted to AoT:R
const INK = "#100f12";
const PAPER = "#faf6eb";
const PAPER_WARM = "#fffaf0";
const RED = "#ed0623";
const GOLD = "#ffe030";
const FOCUS_BLUE = "#1266de";

const FONT_DISPLAY = "'Anton', 'Arial Narrow', sans-serif";
const FONT_HEAVY = "'Archivo Black', Arial, sans-serif";

const SCROLL_RATE = 300;
const PAGE_SIZE = 8;

type Currency = "viz" | "scroll";

const RARITY_STYLES: Record<string, { bg: string; fg: string }> = {
  Mythic: { bg: RED, fg: "#fff" },
  Legendary: { bg: GOLD, fg: INK },
  Epic: { bg: "#9b59b6", fg: "#fff" },
  Rare: { bg: FOCUS_BLUE, fg: "#fff" },
  Uncommon: { bg: "#2ecc71", fg: INK },
  Common: { bg: "#d8d2c4", fg: INK },
};

const RARITY_ORDER: Record<string, number> = {
  Mythic: 0,
  Legendary: 1,
  Epic: 2,
  Rare: 3,
  Uncommon: 4,
  Common: 5,
};

const getRarity = (item: Item): string => {
  if (item.rarity != null) {
    if (item.rarity <= 0.2) return "Mythic";
    if (item.rarity <= 1) return "Legendary";
    if (item.rarity <= 5) return "Epic";
    if (item.rarity <= 15) return "Rare";
    if (item.rarity <= 40) return "Uncommon";
    return "Common";
  }
  if (item.value >= 1000) return "Legendary";
  if (item.value >= 300) return "Epic";
  if (item.value >= 100) return "Rare";
  if (item.value >= 20) return "Uncommon";
  return "Common";
};

// Stable tiny rotation per item so rows look hand-pasted but deterministic
const tiltFor = (id: string): number => {
  let h = 0;
  for (let n = 0; n < id.length; n++) h = (h * 31 + id.charCodeAt(n)) | 0;
  return ((Math.abs(h) % 30) / 10 - 1.5) * 0.6;
};

// Torn-paper edge (StyleKit collage-art clip-path)
const TORN =
  "polygon(0% 3%, 5% 0%, 12% 4%, 20% 1%, 28% 3%, 35% 0%, 42% 2%, 50% 0%, 58% 3%, 65% 1%, 72% 4%, 80% 0%, 88% 2%, 95% 0%, 100% 3%, 100% 97%, 95% 100%, 88% 98%, 80% 100%, 72% 97%, 65% 100%, 58% 98%, 50% 100%, 42% 97%, 35% 100%, 28% 98%, 20% 100%, 12% 97%, 5% 100%, 0% 98%)";

// Halftone dot texture, like Cutout's mast backdrop
const halftone: React.CSSProperties = {
  backgroundImage: "radial-gradient(currentColor .9px, transparent 1px)",
  backgroundSize: "5px 5px",
};

const TrendCell: React.FC<{ trend: Item["rateOfChange"] }> = ({ trend }) => {
  const isRising = trend === "Rising";
  const isFalling = trend === "Falling";
  const bg = isRising ? "#2ecc71" : isFalling ? RED : "#e8e2d2";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        border: `2px solid ${INK}`,
        padding: "3px 11px",
        fontFamily: FONT_DISPLAY,
        fontSize: 11,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color: isRising || isFalling ? "#fff" : INK,
        background: bg,
        transform: isRising ? "rotate(-3deg)" : isFalling ? "rotate(3deg)" : "none",
        boxShadow: `2px 2px 0 ${INK}`,
      }}
    >
      {isRising ? (
        <TrendingUp size={12} strokeWidth={3} />
      ) : isFalling ? (
        <TrendingDown size={12} strokeWidth={3} />
      ) : (
        <Minus size={12} strokeWidth={3} />
      )}
      {trend}
    </span>
  );
};

const ItemImage: React.FC<{ item: Item; size?: number }> = ({ item, size = 48 }) => {
  if (item.emoji && (item.emoji.startsWith("/") || item.emoji.startsWith("http"))) {
    return (
      <img
        src={getItemImageUrl(item.emoji)}
        alt={item.name}
        loading="lazy"
        decoding="async"
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          imageRendering: "pixelated",
        }}
      />
    );
  }
  return <span style={{ fontSize: size * 0.5, lineHeight: 1 }}>👹</span>;
};

const RarityBadge: React.FC<{ rarity: string; tilt?: number }> = ({ rarity, tilt = -3 }) => {
  const s = RARITY_STYLES[rarity] || RARITY_STYLES.Common;
  return (
    <span
      style={{
        display: "inline-flex",
        justifyContent: "center",
        minWidth: 70,
        padding: "3px 12px",
        fontFamily: FONT_DISPLAY,
        fontSize: 11,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        border: `2px solid ${INK}`,
        background: s.bg,
        color: s.fg,
        transform: `rotate(${tilt}deg) skew(-4deg)`,
        boxShadow: `2px 2px 0 ${INK}`,
      }}
    >
      {rarity}
    </span>
  );
};

const WashiTape: React.FC<{ rotate?: number; color?: string }> = ({
  rotate = 3,
  color = GOLD,
}) => (
  <span
    aria-hidden="true"
    style={{
      position: "absolute",
      top: -10,
      left: 28,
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

interface ValueListPageProps {
  items: Item[];
}

export const ValueListPage: React.FC<ValueListPageProps> = ({ items }) => {
  const [currency, setCurrency] = useState<Currency>("viz");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedRarity, setSelectedRarity] = useState("");
  const [selectedTrend, setSelectedTrend] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [detailsItem, setDetailsItem] = useState<Item | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const tableTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [searchTerm]);

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category))).sort(),
    [items]
  );

  const hasActiveFilters =
    !!debouncedSearch || selectedCategory || selectedRarity || selectedTrend || selectedStatus;

  const filtered = useMemo(() => {
    const lower = debouncedSearch.toLowerCase();
    const result = items.filter((item) => {
      if (lower && !item.name.toLowerCase().includes(lower)) return false;
      if (selectedCategory && item.category !== selectedCategory) return false;
      if (selectedRarity && getRarity(item) !== selectedRarity) return false;
      if (selectedTrend && item.rateOfChange !== selectedTrend) return false;
      if (selectedStatus && item.status !== selectedStatus) return false;
      return true;
    });

    return result.sort((a, b) =>
      sortOrder === "asc" ? a.value - b.value : b.value - a.value
    );
  }, [items, debouncedSearch, selectedCategory, selectedRarity, selectedTrend, selectedStatus, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const goToPage = (p: number) => {
    setPage(Math.min(totalPages, Math.max(1, p)));
    tableTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, selectedRarity, selectedTrend, selectedStatus, sortOrder]);

  const resetFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setSelectedCategory("");
    setSelectedRarity("");
    setSelectedTrend("");
    setSelectedStatus("");
    setSortOrder("desc");
    setPage(1);
  };

  const formatValue = (v: number) => {
    const n = currency === "scroll" ? v * SCROLL_RATE : v;
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    return n.toLocaleString();
  };

  const currencyUnit = currency === "scroll" ? "scrolls" : "vizards";
  const taxUnit = currency === "scroll" ? "scrolls" : "gems";

  const getTax = (item: Item) =>
    item.gemTax
      ? { label: "Gem Tax", value: item.gemTax }
      : item.goldTax
      ? { label: "Gold Tax", value: item.goldTax }
      : { label: "Tax", value: 0 };

  const select = (
    name: string,
    value: string,
    change: (s: string) => void,
    options: React.ReactNode
  ) => (
    <label style={{ display: "flex", flexDirection: "column", gap: 7, minWidth: 0 }}>
      <span
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 11,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: RED,
        }}
      >
        {name}
      </span>
      <select
        value={value}
        onChange={(e) => change(e.target.value)}
        style={{
          width: "100%",
          height: 46,
          boxSizing: "border-box",
          padding: "0 12px",
          fontFamily: FONT_HEAVY,
          fontSize: 12,
          color: INK,
          background: PAPER_WARM,
          border: `2px solid ${INK}`,
          borderRadius: 2,
          colorScheme: "light",
          outline: "none",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = RED;
          e.currentTarget.style.boxShadow = `3px 3px 0 ${RED}`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = INK;
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {options}
      </select>
    </label>
  );

  const rangeStart = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filtered.length);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + 4);
    for (let i = Math.max(1, end - 4); i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const cols = "minmax(230px,1fr) 130px 118px 126px 128px 90px 92px";

  const celButton = (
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
    transition: "transform 200ms ease-out, box-shadow 200ms ease-out, background 200ms ease-out",
    ...overrides,
  });

  const paperLift = (e: React.MouseEvent<HTMLElement>, active: boolean) => {
    const el = e.currentTarget as HTMLElement;
    if (active) {
      el.style.transform = "translateY(-4px) rotate(-1deg) skew(-5deg)";
      el.style.boxShadow = `6px 6px 0 ${RED}`;
    } else {
      el.style.transform = "skew(-5deg)";
      el.style.boxShadow = `3px 3px 0 rgba(16,15,18,0.9)`;
    }
  };

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        color: INK,
        background: PAPER,
        minHeight: "100vh",
        fontVariantNumeric: "tabular-nums",
        position: "relative",
      }}
    >
      {/* paper grain */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          color: INK,
          opacity: 0.05,
          ...halftone,
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16" style={{ position: "relative" }}>
        {/* Masthead */}
        <div className="text-center" style={{ marginBottom: 40, position: "relative" }}>
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "55% 6% 8%",
              color: INK,
              opacity: 0.14,
              ...halftone,
            }}
          />
          <h1
            style={{
              fontFamily: FONT_HEAVY,
              fontWeight: 400,
              fontSize: "clamp(2.6rem, 7vw, 4.6rem)",
              lineHeight: 1,
              margin: 0,
              transform: "rotate(-3deg)",
              position: "relative",
            }}
          >
            AoT:R{" "}
            <span
              style={{
                display: "inline-block",
                fontFamily: FONT_DISPLAY,
                color: PAPER,
                background: INK,
                padding: "0 0.08em",
                transform: "rotate(3deg) skew(-6deg)",
              }}
            >
              ITEM
            </span>{" "}
            <span
              style={{
                display: "inline-block",
                color: PAPER,
                background: RED,
                padding: "0 0.09em",
                transform: "rotate(-4deg) skew(-6deg)",
                boxShadow: `4px 4px 0 ${GOLD}`,
              }}
            >
              VALUES
            </span>
          </h1>

          <p
            style={{
              display: "inline-block",
              margin: "22px auto 0",
              padding: "3px 16px",
              fontFamily: FONT_DISPLAY,
              fontSize: 16,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              background: INK,
              color: PAPER_WARM,
              transform: "rotate(-2deg) skew(-6deg)",
            }}
          >
            Check values, demand, tax &amp; prestige before you trade
          </p>
        </div>

        {/* Search + currency switch */}
        <section
          aria-label="Search and filters"
          style={{
            position: "relative",
            background: PAPER_WARM,
            border: `3px solid ${INK}`,
            boxShadow: `6px 6px 0 ${RED}`,
            padding: 24,
            marginBottom: 30,
            transform: "rotate(-0.4deg)",
          }}
        >
          <WashiTape rotate={-4} color={GOLD} />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0,1.05fr) minmax(0,1.15fr) 340px",
              gap: 20,
              alignItems: "center",
            }}
            className="max-md:grid-cols-1 max-md:gap-4"
          >
            <div>
              <h2
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 400,
                  fontSize: 30,
                  lineHeight: 1,
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                  margin: 0,
                  transform: "skew(-6deg)",
                }}
              >
                Market Values
              </h2>
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: 13,
                  fontWeight: 700,
                  lineHeight: 1.4,
                  color: INK,
                  opacity: 0.7,
                }}
              >
                Search, sort, and compare current item values.
              </p>
            </div>

            <label style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <span
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 11,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: RED,
                }}
              >
                Find item
              </span>
              <div style={{ position: "relative" }}>
                <Search
                  size={18}
                  strokeWidth={3}
                  style={{
                    position: "absolute",
                    left: 13,
                    top: 14,
                    color: INK,
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search names"
                  style={{
                    width: "100%",
                    height: 48,
                    boxSizing: "border-box",
                    padding: "0 16px 0 41px",
                    border: `2px solid ${INK}`,
                    borderRadius: 2,
                    background: "#fff",
                    fontFamily: FONT_HEAVY,
                    fontSize: 13,
                    color: INK,
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = RED;
                    e.currentTarget.style.boxShadow = `3px 3px 0 ${RED}`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = INK;
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
              </div>
            </label>

            <div>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 11,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: RED,
                  marginBottom: 7,
                }}
              >
                Display value as
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  gap: 12,
                }}
              >
                {(["viz", "scroll"] as Currency[]).map((u, idx) => (
                  <button
                    type="button"
                    key={u}
                    aria-pressed={currency === u}
                    onClick={() => setCurrency(u)}
                    onMouseOver={(e) => paperLift(e, currency !== u)}
                    onMouseOut={(e) => paperLift(e, false)}
                    style={celButton({
                      background: currency === u ? GOLD : PAPER_WARM,
                      color: INK,
                      transform:
                        currency === u
                          ? `rotate(${idx === 0 ? -2 : 2}deg) skew(-5deg)`
                          : `rotate(${idx === 0 ? -1 : 1}deg) skew(-5deg)`,
                      boxShadow: `3px 3px 0 ${INK}`,
                      border: `2px solid ${INK}`,
                    })}
                  >
                    {u === "viz" ? (
                      <Gem size={15} strokeWidth={2.5} />
                    ) : (
                      <Coins size={15} strokeWidth={2.5} />
                    )}
                    {u === "viz" ? "Viz" : "Scrolls"}
                  </button>
                ))}
              </div>
              <p
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 10,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  marginTop: 8,
                  textAlign: "center",
                  opacity: 0.6,
                }}
              >
                1 Viz = 300 Scrolls
              </p>
            </div>
          </div>

          {/* Advanced filters */}
          <div
            style={{
              border: `2px dashed ${INK}`,
              marginTop: 20,
              padding: 14,
              background: PAPER,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                aria-expanded={advancedOpen}
                onClick={() => setAdvancedOpen((v) => !v)}
                style={celButton({ fontSize: 11, padding: "8px 14px" })}
              >
                Advanced filters {advancedOpen ? "▲" : "▼"}
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  style={celButton({
                    fontSize: 11,
                    padding: "8px 14px",
                    background: RED,
                    color: "#fff",
                  })}
                >
                  <X size={13} strokeWidth={3} />
                  Clear
                </button>
              )}
            </div>

            {advancedOpen && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,minmax(0,1fr))",
                  gap: 14,
                  marginTop: 16,
                  paddingTop: 16,
                  borderTop: `2px dashed ${INK}`,
                }}
                className="max-md:grid-cols-1"
              >
                {select(
                  "Sort",
                  sortOrder,
                  (v) => setSortOrder(v as "asc" | "desc"),
                  <>
                    <option value="desc">Value high-low</option>
                    <option value="asc">Value low-high</option>
                  </>
                )}
                {select(
                  "Category",
                  selectedCategory,
                  setSelectedCategory,
                  <>
                    <option value="">All ({items.length})</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c} ({items.filter((i) => i.category === c).length})
                      </option>
                    ))}
                  </>
                )}
                {select(
                  "Rarity",
                  selectedRarity,
                  setSelectedRarity,
                  <>
                    <option value="">All rarities</option>
                    {Object.keys(RARITY_ORDER).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </>
                )}
                {select(
                  "Trend",
                  selectedTrend,
                  setSelectedTrend,
                  <>
                    <option value="">Any trend</option>
                    <option value="Rising">Rising</option>
                    <option value="Stable">Stable</option>
                    <option value="Falling">Falling</option>
                    <option value="Overpriced">Overpriced</option>
                  </>
                )}
                {select(
                  "Status",
                  selectedStatus,
                  setSelectedStatus,
                  <>
                    <option value="">Any status</option>
                    <option value="Obtainable">Obtainable</option>
                    <option value="Unobtainable">Unobtainable</option>
                    <option value="Limited">Limited</option>
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Desktop table */}
        <section
          aria-label="Item values"
          ref={tableTopRef}
          style={{
            position: "relative",
            background: PAPER_WARM,
            border: `3px solid ${INK}`,
            boxShadow: `7px 7px 0 ${INK}`,
            padding: 16,
            marginBottom: 30,
            transform: "rotate(0.3deg)",
          }}
        >
          <WashiTape rotate={5} color={GOLD} />

          <div className="hidden md:block">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: cols,
                alignItems: "center",
                padding: "10px 16px 14px",
                borderBottom: `3px solid ${INK}`,
                marginBottom: 14,
              }}
            >
              {["Item", "Value", "Trend", "Tax", "Demand", "Prestige", "Details"].map(
                (t, i) => (
                  <div
                    key={t}
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 12,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      textAlign: t === "Item" ? "left" : "center",
                      transform:
                        t === "Item" ? "none" : `rotate(${(i % 2 ? 2 : -2) * 0.6}deg)`,
                    }}
                  >
                    {t}
                  </div>
                )
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {pageItems.map((item) => {
                const rarity = getRarity(item);
                const tax = getTax(item);
                const demandLabel =
                  item.demand >= 8 ? "High" : item.demand >= 5 ? "Medium" : "Low";
                const demandColor =
                  item.demand >= 8 ? "#2ecc71" : item.demand >= 5 ? "#f39c12" : RED;
                const tilt = tiltFor(item.id);

                return (
                  <article
                    key={item.id}
                    style={{
                      boxSizing: "border-box",
                      padding: "12px 16px",
                      minHeight: 80,
                      border: `2px solid ${INK}`,
                      background: "#fff",
                      display: "grid",
                      gridTemplateColumns: cols,
                      alignItems: "center",
                      boxShadow: `4px 4px 0 ${INK}`,
                      transform: `rotate(${tilt}deg)`,
                      transition: "transform 200ms ease-out, box-shadow 200ms ease-out",
                    }}
                    onMouseOver={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = "rotate(0deg) translateY(-3px)";
                      el.style.boxShadow = `7px 7px 0 ${RED}`;
                    }}
                    onMouseOut={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = `rotate(${tilt}deg)`;
                      el.style.boxShadow = `4px 4px 0 ${INK}`;
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        minWidth: 0,
                      }}
                    >
                      <span
                        style={{
                          width: 54,
                          height: 54,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          background: PAPER,
                          border: `2px solid ${INK}`,
                          boxShadow: `2px 2px 0 ${INK}`,
                          transform: "rotate(-2deg)",
                        }}
                      >
                        <ItemImage item={item} size={42} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <h3
                          style={{
                            fontFamily: FONT_DISPLAY,
                            fontWeight: 400,
                            fontSize: 17,
                            lineHeight: 1.05,
                            textTransform: "uppercase",
                            letterSpacing: "0.02em",
                            margin: "0 0 7px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.name}
                        </h3>
                        <RarityBadge rarity={rarity} tilt={tilt * 2} />
                      </div>
                    </div>

                    <div style={{ textAlign: "center", fontSize: 15 }}>
                      <span
                        style={{
                          display: "inline-flex",
                          gap: 5,
                          alignItems: "center",
                          whiteSpace: "nowrap",
                          fontFamily: FONT_HEAVY,
                          fontSize: 13,
                        }}
                      >
                        {currency === "viz" ? (
                          <Gem size={15} strokeWidth={2.5} />
                        ) : (
                          <Coins size={15} strokeWidth={2.5} />
                        )}
                        {formatValue(item.value)}
                        <span
                          style={{
                            fontFamily: FONT_DISPLAY,
                            fontSize: 10,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            opacity: 0.55,
                          }}
                        >
                          {currencyUnit}
                        </span>
                      </span>
                    </div>

                    <div style={{ textAlign: "center" }}>
                      <TrendCell trend={item.rateOfChange} />
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 5,
                        fontFamily: FONT_HEAVY,
                        fontSize: 13,
                      }}
                    >
                      {tax.value > 0 ? (
                        <>
                          {tax.label === "Gem Tax" ? (
                            <Gem size={15} strokeWidth={2.5} />
                          ) : (
                            <Coins size={15} strokeWidth={2.5} />
                          )}
                          {(currency === "scroll"
                            ? tax.value * SCROLL_RATE
                            : tax.value
                          ).toLocaleString()}
                        </>
                      ) : (
                        <span style={{ opacity: 0.4 }}>None</span>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          fontFamily: FONT_HEAVY,
                          fontSize: 12,
                          color: demandColor,
                        }}
                      >
                        <Flame size={13} strokeWidth={2.5} />
                        {item.demand}/10 {demandLabel}
                      </span>
                      <span
                        style={{
                          display: "block",
                          height: 9,
                          width: 72,
                          border: `2px solid ${INK}`,
                          background: "#fff",
                          boxSizing: "border-box",
                          transform: "skew(-8deg)",
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            height: "100%",
                            width: Math.min(100, item.demand * 10) + "%",
                            background: demandColor,
                          }}
                        />
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 5,
                        fontFamily: FONT_HEAVY,
                        fontSize: 13,
                      }}
                    >
                      <Crown size={15} strokeWidth={2.5} />
                      P{item.prestige}
                    </div>

                    <div style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => setDetailsItem(item)}
                        onMouseOver={(e) => paperLift(e, true)}
                        onMouseOut={(e) => paperLift(e, false)}
                        style={celButton({
                          minHeight: 34,
                          padding: "6px 14px",
                          fontSize: 11,
                          background: GOLD,
                          color: INK,
                        })}
                      >
                        <Info size={12} strokeWidth={3} />
                        View
                      </button>
                    </div>
                  </article>
                );
              })}

              {!pageItems.length && (
                <p
                  style={{
                    padding: "36px 20px",
                    textAlign: "center",
                    fontFamily: FONT_DISPLAY,
                    fontSize: 16,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    opacity: 0.6,
                  }}
                >
                  No matching items. Try another search or clear your filters.
                </p>
              )}
            </div>
          </div>

          {/* Mobile cards */}
          <div
            className="md:hidden"
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            {pageItems.map((item) => {
              const rarity = getRarity(item);
              const tax = getTax(item);
              const demandLabel =
                item.demand >= 8 ? "High" : item.demand >= 5 ? "Medium" : "Low";
              const demandColor =
                item.demand >= 8 ? "#2ecc71" : item.demand >= 5 ? "#f39c12" : RED;
              const tilt = tiltFor(item.id);

              return (
                <article
                  key={item.id}
                  style={{
                    boxSizing: "border-box",
                    padding: 14,
                    border: `2px solid ${INK}`,
                    background: "#fff",
                    boxShadow: `4px 4px 0 ${INK}`,
                    transform: `rotate(${tilt * 0.7}deg)`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        width: 54,
                        height: 54,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        background: PAPER,
                        border: `2px solid ${INK}`,
                        boxShadow: `2px 2px 0 ${INK}`,
                        transform: "rotate(-2deg)",
                      }}
                    >
                      <ItemImage item={item} size={42} />
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3
                        style={{
                          fontFamily: FONT_DISPLAY,
                          fontWeight: 400,
                          fontSize: 16,
                          lineHeight: 1.05,
                          textTransform: "uppercase",
                          margin: "0 0 7px",
                        }}
                      >
                        {item.name}
                      </h3>
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        <RarityBadge rarity={rarity} tilt={tilt * 2} />
                        <TrendCell trend={item.rateOfChange} />
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                      gap: "10px 8px",
                      alignItems: "center",
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: `2px dashed ${INK}`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        fontFamily: FONT_HEAVY,
                        fontSize: 12,
                      }}
                    >
                      {currency === "viz" ? (
                        <Gem size={14} strokeWidth={2.5} />
                      ) : (
                        <Coins size={14} strokeWidth={2.5} />
                      )}
                      {formatValue(item.value)}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        fontFamily: FONT_HEAVY,
                        fontSize: 12,
                      }}
                    >
                      {tax.value > 0 ? (
                        <>
                          {tax.label === "Gem Tax" ? (
                            <Gem size={14} strokeWidth={2.5} />
                          ) : (
                            <Coins size={14} strokeWidth={2.5} />
                          )}
                          {(currency === "scroll"
                            ? tax.value * SCROLL_RATE
                            : tax.value
                          ).toLocaleString()}
                        </>
                      ) : (
                        <span style={{ opacity: 0.4 }}>No tax</span>
                      )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        fontFamily: FONT_HEAVY,
                        fontSize: 12,
                        color: demandColor,
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Flame size={13} strokeWidth={2.5} />
                        {item.demand}/10 {demandLabel}
                      </span>
                      <span
                        style={{
                          display: "block",
                          height: 9,
                          width: "100%",
                          maxWidth: 92,
                          border: `2px solid ${INK}`,
                          background: "#fff",
                          boxSizing: "border-box",
                          transform: "skew(-8deg)",
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            height: "100%",
                            width: Math.min(100, item.demand * 10) + "%",
                            background: demandColor,
                          }}
                        />
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          fontFamily: FONT_HEAVY,
                          fontSize: 12,
                        }}
                      >
                        <Crown size={14} strokeWidth={2.5} />
                        P{item.prestige}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailsItem(item)}
                        style={celButton({
                          minHeight: 32,
                          padding: "5px 12px",
                          fontSize: 10,
                          background: GOLD,
                          color: INK,
                        })}
                      >
                        <Info size={12} strokeWidth={3} />
                        View
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {!pageItems.length && (
              <p
                style={{
                  padding: "36px 20px",
                  textAlign: "center",
                  fontFamily: FONT_DISPLAY,
                  fontSize: 16,
                  textTransform: "uppercase",
                  opacity: 0.6,
                }}
              >
                No matching items.
              </p>
            )}
          </div>

          {/* Pagination */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              borderTop: `3px solid ${INK}`,
              marginTop: 18,
              paddingTop: 18,
              paddingBottom: 4,
            }}
          >
            <span
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 11,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              Showing {rangeStart}-{rangeEnd} of {filtered.length}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                style={celButton({
                  padding: "8px 12px",
                  fontSize: 11,
                  background: safePage <= 1 ? "#d8d2c4" : INK,
                  cursor: safePage <= 1 ? "not-allowed" : "pointer",
                })}
              >
                <ChevronLeft size={14} strokeWidth={3} />
                Previous
              </button>
              <span
                style={{
                  fontFamily: FONT_HEAVY,
                  fontSize: 12,
                }}
              >
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                style={celButton({
                  padding: "8px 12px",
                  fontSize: 11,
                  background: safePage >= totalPages ? "#d8d2c4" : INK,
                  cursor: safePage >= totalPages ? "not-allowed" : "pointer",
                })}
              >
                Next
                <ChevronRight size={14} strokeWidth={3} />
              </button>
            </div>
          </div>
        </section>

        <div className="mt-10">
          <DisplayAd />
        </div>

        {/* Details modal */}
        {detailsItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(16,15,18,0.6)" }}
            onClick={() => setDetailsItem(null)}
          >
            <div
              className="w-full max-w-md"
              style={{
                position: "relative",
                background: PAPER_WARM,
                border: `3px solid ${INK}`,
                boxShadow: `9px 9px 0 ${RED}`,
                transform: "rotate(-1deg)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <WashiTape rotate={-5} color={GOLD} />

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  padding: 18,
                  borderBottom: `3px solid ${INK}`,
                  background: INK,
                }}
              >
                <h3
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 400,
                    fontSize: 24,
                    lineHeight: 1,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                    margin: 0,
                    color: PAPER_WARM,
                    transform: "skew(-6deg)",
                  }}
                >
                  {detailsItem.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setDetailsItem(null)}
                  aria-label="Close details"
                  style={celButton({ padding: 6, minWidth: 38, background: RED })}
                >
                  <X size={16} strokeWidth={3} />
                </button>
              </div>

              <div
                style={{
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <span
                    style={{
                      width: 98,
                      height: 98,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      background: "#fff",
                      border: `3px solid ${INK}`,
                      boxShadow: `4px 4px 0 ${GOLD}`,
                      transform: "rotate(-3deg)",
                    }}
                  >
                    <ItemImage item={detailsItem} size={80} />
                  </span>
                  <div>
                    <RarityBadge rarity={getRarity(detailsItem)} tilt={-4} />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        marginTop: 12,
                        fontFamily: FONT_HEAVY,
                        fontSize: 20,
                      }}
                    >
                      {currency === "viz" ? (
                        <Gem size={20} strokeWidth={2.5} />
                      ) : (
                        <Coins size={20} strokeWidth={2.5} />
                      )}
                      {formatValue(detailsItem.value)}
                      <span
                        style={{
                          fontFamily: FONT_DISPLAY,
                          fontSize: 11,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          opacity: 0.55,
                        }}
                      >
                        {currencyUnit}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                    gap: 12,
                  }}
                >
                  {[
                    {
                      name: getTax(detailsItem).label,
                      value:
                        getTax(detailsItem).value > 0
                          ? `${(currency === "scroll"
                              ? getTax(detailsItem).value * SCROLL_RATE
                              : getTax(detailsItem).value
                            ).toLocaleString()} ${taxUnit}`
                          : "None",
                      icon:
                        getTax(detailsItem).label === "Gem Tax" ? (
                          <Gem size={16} strokeWidth={2.5} />
                        ) : (
                          <Coins size={16} strokeWidth={2.5} />
                        ),
                    },
                    {
                      name: "Demand",
                      value: `${detailsItem.demand}/10`,
                      icon: <Flame size={16} strokeWidth={2.5} />,
                    },
                    {
                      name: "Prestige",
                      value: `P${detailsItem.prestige}`,
                      icon: <Crown size={16} strokeWidth={2.5} />,
                    },
                    {
                      name: "Trend",
                      value: detailsItem.rateOfChange,
                      icon:
                        detailsItem.rateOfChange === "Rising" ? (
                          <TrendingUp size={16} strokeWidth={2.5} />
                        ) : detailsItem.rateOfChange === "Falling" ? (
                          <TrendingDown size={16} strokeWidth={2.5} />
                        ) : (
                          <Minus size={16} strokeWidth={2.5} />
                        ),
                    },
                    {
                      name: "Status",
                      value: detailsItem.status,
                      icon: <Info size={16} strokeWidth={2.5} />,
                    },
                  ].map((stat, i) => (
                    <div
                      key={stat.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 12px",
                        border: `2px solid ${INK}`,
                        background: i % 2 ? PAPER : "#fff",
                        boxShadow: `3px 3px 0 ${INK}`,
                        minWidth: 0,
                        boxSizing: "border-box",
                        transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)`,
                      }}
                    >
                      {stat.icon}
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontFamily: FONT_DISPLAY,
                            fontSize: 10,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: RED,
                          }}
                        >
                          {stat.name}
                        </div>
                        <div
                          style={{
                            fontFamily: FONT_HEAVY,
                            fontSize: 13,
                            lineHeight: "18px",
                          }}
                        >
                          {stat.value}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 11,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      marginBottom: 6,
                      color: RED,
                    }}
                  >
                    Obtained From
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      fontSize: 14,
                      lineHeight: 1.5,
                      padding: "10px 12px",
                      border: `2px dashed ${INK}`,
                      background: "#fff",
                      transform: "rotate(0.3deg)",
                    }}
                  >
                    {detailsItem.obtainedFrom || "Unknown"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
