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

// Cel Shading design system (StyleKit)
const INK = "#1a1a2e";
const CEL_WHITE = "#fafaf5";
const RED = "#e63946";
const AQUA = "#4ea8de";
const GRASS = "#2ecc71";
const SUNSET = "#f1c40f";

const SCROLL_RATE = 300;
const PAGE_SIZE = 8;

type Currency = "viz" | "scroll";

const RARITY_COLORS: Record<string, string> = {
  Mythic: "#e63946",
  Legendary: "#f1c40f",
  Epic: "#9b59b6",
  Rare: "#4ea8de",
  Uncommon: "#2ecc71",
  Common: "#8d8d8d",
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

const celPanel: React.CSSProperties = {
  boxSizing: "border-box",
  background: "#ffffff",
  border: `3px solid ${INK}`,
  borderRadius: 0,
  boxShadow: `4px 4px 0 ${INK}`,
};

const celButton: React.CSSProperties = {
  fontFamily: "'Inter', 'Arial Black', sans-serif",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  color: INK,
  cursor: "pointer",
  padding: "10px 18px",
  border: `3px solid ${INK}`,
  borderRadius: 0,
  background: CEL_WHITE,
  boxShadow: `3px 3px 0 ${INK}`,
  display: "inline-flex",
  gap: 7,
  justifyContent: "center",
  alignItems: "center",
  transition: "all 75ms linear",
};

const celLabel: React.CSSProperties = {
  fontFamily: "'Inter', 'Arial Black', sans-serif",
  fontSize: 11,
  fontWeight: 900,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  color: INK,
  lineHeight: 1.35,
};

const TrendCell: React.FC<{ trend: Item["rateOfChange"] }> = ({ trend }) => {
  const isRising = trend === "Rising";
  const isFalling = trend === "Falling";
  const bg = isRising ? GRASS : isFalling ? RED : AQUA;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        border: `2px solid ${INK}`,
        borderRadius: 999,
        padding: "3px 12px",
        fontFamily: "'Inter', 'Arial Black', sans-serif",
        fontSize: 10,
        fontWeight: 900,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
        color: "#fff",
        background: bg,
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

const RarityBadge: React.FC<{ rarity: string }> = ({ rarity }) => (
  <span
    style={{
      display: "inline-flex",
      justifyContent: "center",
      minWidth: 68,
      padding: "3px 12px",
      fontFamily: "'Inter', 'Arial Black', sans-serif",
      fontSize: 10,
      fontWeight: 900,
      letterSpacing: "0.04em",
      textTransform: "uppercase",
      border: `2px solid ${INK}`,
      borderRadius: 999,
      background: RARITY_COLORS[rarity] || RARITY_COLORS.Common,
      color: "#fff",
    }}
  >
    {rarity}
  </span>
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
      <span style={celLabel}>{name}</span>
      <select
        value={value}
        onChange={(e) => change(e.target.value)}
        style={{
          width: "100%",
          height: 46,
          boxSizing: "border-box",
          padding: "0 13px",
          fontFamily: "'Inter', 'Arial Black', sans-serif",
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.02em",
          textTransform: "uppercase",
          color: INK,
          background: "#fff",
          border: `3px solid ${INK}`,
          borderRadius: 0,
          colorScheme: "light",
          outline: "none",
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

  return (
    <div
      style={{
        fontFamily: "'Inter', 'Arial Black', sans-serif",
        color: INK,
        background: CEL_WHITE,
        minHeight: "100vh",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* Heading */}
        <div className="text-center" style={{ marginBottom: 36 }}>
          <h1
            style={{
              fontFamily: "'Inter', 'Arial Black', sans-serif",
              fontWeight: 900,
              fontSize: "clamp(2.5rem, 6vw, 3.5rem)",
              lineHeight: 1,
              letterSpacing: "-0.02em",
              textTransform: "uppercase",
              margin: 0,
              color: INK,
            }}
          >
            AoT:R Item{" "}
            <span
              style={{
                display: "inline-block",
                background: SUNSET,
                border: `3px solid ${INK}`,
                boxShadow: `4px 4px 0 ${INK}`,
                padding: "0 14px",
                transform: "rotate(-1.5deg)",
              }}
            >
              Values
            </span>
          </h1>

          <p
            style={{
              margin: "18px auto 0",
              maxWidth: 560,
              fontSize: 16,
              fontWeight: 700,
              lineHeight: 1.5,
              color: INK,
            }}
          >
            Check current item values, demand, tax, prestige requirements, and trend
            before you trade.
          </p>
        </div>

        {/* Search + currency switch */}
        <section aria-label="Search and filters" style={{ ...celPanel, padding: 24, marginBottom: 24 }}>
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
                  fontFamily: "'Inter', 'Arial Black', sans-serif",
                  fontWeight: 900,
                  fontSize: 28,
                  lineHeight: 1.1,
                  textTransform: "uppercase",
                  letterSpacing: "-0.02em",
                  margin: 0,
                }}
              >
                Market Values
              </h2>
              <p style={{ margin: "8px 0 0", fontSize: 14, fontWeight: 700, lineHeight: 1.5 }}>
                Search, sort, and compare current item values.
              </p>
            </div>

            <label style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <span style={celLabel}>Find item</span>
              <div style={{ position: "relative" }}>
                <Search
                  size={18}
                  strokeWidth={3}
                  style={{
                    position: "absolute",
                    left: 14,
                    top: 15,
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
                    padding: "0 16px 0 42px",
                    border: `3px solid ${INK}`,
                    borderRadius: 0,
                    background: "#fff",
                    fontFamily: "'Inter', 'Arial Black', sans-serif",
                    fontSize: 14,
                    fontWeight: 700,
                    color: INK,
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = AQUA;
                    e.currentTarget.style.boxShadow = `3px 3px 0 ${AQUA}`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = INK;
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
              </div>
            </label>

            <div>
              <div style={{ ...celLabel, marginBottom: 7 }}>Display value as</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  gap: 10,
                }}
              >
                {(["viz", "scroll"] as Currency[]).map((u) => (
                  <button
                    type="button"
                    key={u}
                    aria-pressed={currency === u}
                    onClick={() => setCurrency(u)}
                    style={{
                      ...celButton,
                      padding: "9px 10px",
                      fontSize: 11,
                      background: currency === u ? SUNSET : "#fff",
                      color: INK,
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = "translate(-2px,-2px)";
                      e.currentTarget.style.boxShadow = `5px 5px 0 ${INK}`;
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = "none";
                      e.currentTarget.style.boxShadow = `3px 3px 0 ${INK}`;
                    }}
                    onMouseDown={(e) => {
                      e.currentTarget.style.transform = "scaleX(1.1) scaleY(0.9)";
                    }}
                    onMouseUp={(e) => {
                      e.currentTarget.style.transform = "none";
                    }}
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
              <p style={{ ...celLabel, marginTop: 8, textAlign: "center", fontSize: 10 }}>
                1 Viz = 300 Scrolls
              </p>
            </div>
          </div>

          {/* Advanced filters */}
          <div
            style={{
              border: `3px solid ${INK}`,
              marginTop: 20,
              padding: 14,
              background: CEL_WHITE,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <button
                type="button"
                aria-expanded={advancedOpen}
                onClick={() => setAdvancedOpen((v) => !v)}
                style={{ ...celButton, padding: "8px 14px", fontSize: 11 }}
              >
                Advanced filters {advancedOpen ? "▲" : "▼"}
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    ...celButton,
                    fontSize: 11,
                    background: RED,
                    color: "#fff",
                  }}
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
                  borderTop: `3px solid ${INK}`,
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
          style={{ ...celPanel, padding: 16, marginBottom: 24 }}
        >
          <div className="hidden md:block">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: cols,
                alignItems: "center",
                padding: "12px 16px 16px",
                borderBottom: `3px solid ${INK}`,
                marginBottom: 12,
              }}
            >
              {["Item", "Value", "Trend", "Tax", "Demand", "Prestige", "Details"].map(
                (t) => (
                  <div
                    key={t}
                    style={{
                      ...celLabel,
                      fontSize: 11,
                      textAlign: t === "Item" ? "left" : "center",
                    }}
                  >
                    {t}
                  </div>
                )
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {pageItems.map((item) => {
                const rarity = getRarity(item);
                const tax = getTax(item);
                const demandLabel =
                  item.demand >= 8 ? "High" : item.demand >= 5 ? "Medium" : "Low";
                const demandColor =
                  item.demand >= 8 ? GRASS : item.demand >= 5 ? SUNSET : RED;

                return (
                  <article
                    key={item.id}
                    style={{
                      boxSizing: "border-box",
                      padding: "12px 16px",
                      minHeight: 80,
                      border: `3px solid ${INK}`,
                      background: "#fff",
                      display: "grid",
                      gridTemplateColumns: cols,
                      alignItems: "center",
                      boxShadow: `3px 3px 0 ${INK}`,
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
                          width: 52,
                          height: 52,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          background: "#fff",
                          border: `3px solid ${INK}`,
                        }}
                      >
                        <ItemImage item={item} size={42} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <h3
                          style={{
                            fontFamily: "'Inter', 'Arial Black', sans-serif",
                            fontWeight: 900,
                            fontSize: 16,
                            lineHeight: 1.1,
                            textTransform: "uppercase",
                            letterSpacing: "-0.01em",
                            margin: "0 0 6px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.name}
                        </h3>
                        <RarityBadge rarity={rarity} />
                      </div>
                    </div>

                    <div style={{ textAlign: "center", fontSize: 15 }}>
                      <span
                        style={{
                          display: "inline-flex",
                          gap: 5,
                          alignItems: "center",
                          whiteSpace: "nowrap",
                          fontWeight: 900,
                          fontFamily: "'Inter', 'Arial Black', sans-serif",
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
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: "uppercase",
                            color: INK,
                            opacity: 0.6,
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
                        fontSize: 14,
                        fontWeight: 900,
                        fontFamily: "'Inter', 'Arial Black', sans-serif",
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
                        <span style={{ opacity: 0.45 }}>None</span>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 13,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 900,
                          fontFamily: "'Inter', 'Arial Black', sans-serif",
                          color: demandColor,
                        }}
                      >
                        {item.demand}/10 {demandLabel}
                      </span>
                      <span
                        style={{
                          display: "block",
                          height: 8,
                          width: 70,
                          border: `2px solid ${INK}`,
                          background: "#fff",
                          boxSizing: "border-box",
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
                        fontSize: 14,
                        fontWeight: 900,
                        fontFamily: "'Inter', 'Arial Black', sans-serif",
                      }}
                    >
                      <Crown size={15} strokeWidth={2.5} />
                      P{item.prestige}
                    </div>

                    <div style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => setDetailsItem(item)}
                        style={{
                          ...celButton,
                          minHeight: 34,
                          padding: "6px 14px",
                          fontSize: 10,
                          background: AQUA,
                          color: "#fff",
                        }}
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
                    fontWeight: 700,
                    fontSize: 15,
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
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            {pageItems.map((item) => {
              const rarity = getRarity(item);
              const tax = getTax(item);
              const demandLabel =
                item.demand >= 8 ? "High" : item.demand >= 5 ? "Medium" : "Low";
              const demandColor =
                item.demand >= 8 ? GRASS : item.demand >= 5 ? SUNSET : RED;

              return (
                <article
                  key={item.id}
                  style={{
                    boxSizing: "border-box",
                    padding: 14,
                    border: `3px solid ${INK}`,
                    background: "#fff",
                    boxShadow: `3px 3px 0 ${INK}`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        width: 52,
                        height: 52,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        background: "#fff",
                        border: `3px solid ${INK}`,
                      }}
                    >
                      <ItemImage item={item} size={42} />
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3
                        style={{
                          fontFamily: "'Inter', 'Arial Black', sans-serif",
                          fontWeight: 900,
                          fontSize: 15,
                          lineHeight: 1.1,
                          textTransform: "uppercase",
                          margin: "0 0 6px",
                        }}
                      >
                        {item.name}
                      </h3>
                      <div
                        style={{
                          display: "flex",
                          gap: 6,
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        <RarityBadge rarity={rarity} />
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
                      fontSize: 13,
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: `3px solid ${INK}`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        fontWeight: 900,
                        fontFamily: "'Inter', 'Arial Black', sans-serif",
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
                        fontWeight: 900,
                        fontFamily: "'Inter', 'Arial Black', sans-serif",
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
                        <span style={{ opacity: 0.45 }}>No tax</span>
                      )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        fontWeight: 900,
                        fontFamily: "'Inter', 'Arial Black', sans-serif",
                        color: demandColor,
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Flame size={14} strokeWidth={2.5} />
                        {item.demand}/10 {demandLabel}
                      </span>
                      <span
                        style={{
                          display: "block",
                          height: 8,
                          width: "100%",
                          maxWidth: 90,
                          border: `2px solid ${INK}`,
                          background: "#fff",
                          boxSizing: "border-box",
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
                          fontWeight: 900,
                          fontFamily: "'Inter', 'Arial Black', sans-serif",
                        }}
                      >
                        <Crown size={14} strokeWidth={2.5} />
                        P{item.prestige}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailsItem(item)}
                        style={{
                          ...celButton,
                          minHeight: 32,
                          padding: "5px 12px",
                          fontSize: 10,
                          background: AQUA,
                          color: "#fff",
                        }}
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
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                No matching items. Try another search or clear your filters.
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
              marginTop: 16,
              paddingTop: 18,
              paddingBottom: 4,
            }}
          >
            <span style={celLabel}>
              Showing {rangeStart}-{rangeEnd} of {filtered.length}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                style={{
                  ...celButton,
                  padding: "8px 12px",
                  opacity: safePage <= 1 ? 1 : 1,
                  background: safePage <= 1 ? "#d8d8d2" : SUNSET,
                }}
              >
                <ChevronLeft size={14} strokeWidth={3} />
                Previous
              </button>
              <span style={{ ...celLabel, fontSize: 13 }}>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                style={{
                  ...celButton,
                  padding: "8px 12px",
                  background: safePage >= totalPages ? "#d8d8d2" : SUNSET,
                }}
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
            style={{ background: "rgba(26,26,46,0.55)" }}
            onClick={() => setDetailsItem(null)}
          >
            <div
              className="w-full max-w-md"
              style={{
                ...celPanel,
                background: CEL_WHITE,
                boxShadow: `6px 6px 0 ${INK}`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  padding: 18,
                  borderBottom: `3px solid ${INK}`,
                  background: SUNSET,
                }}
              >
                <h3
                  style={{
                    fontFamily: "'Inter', 'Arial Black', sans-serif",
                    fontWeight: 900,
                    fontSize: 22,
                    lineHeight: 1.05,
                    textTransform: "uppercase",
                    letterSpacing: "-0.02em",
                    margin: 0,
                    color: INK,
                  }}
                >
                  {detailsItem.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setDetailsItem(null)}
                  aria-label="Close details"
                  style={{
                    ...celButton,
                    padding: 6,
                    minWidth: 38,
                    background: "#fff",
                  }}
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
                      width: 96,
                      height: 96,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      background: "#fff",
                      border: `3px solid ${INK}`,
                      boxShadow: `4px 4px 0 ${INK}`,
                    }}
                  >
                    <ItemImage item={detailsItem} size={80} />
                  </span>
                  <div>
                    <RarityBadge rarity={getRarity(detailsItem)} />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: 22,
                        marginTop: 12,
                        fontWeight: 900,
                        fontFamily: "'Inter', 'Arial Black', sans-serif",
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
                          ...celLabel,
                          fontSize: 11,
                          opacity: 0.6,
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
                      value: getTax(detailsItem).value > 0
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
                  ].map((stat) => (
                    <div
                      key={stat.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 12px",
                        border: `3px solid ${INK}`,
                        background: "#fff",
                        minWidth: 0,
                        boxSizing: "border-box",
                      }}
                    >
                      {stat.icon}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ ...celLabel, fontSize: 9 }}>{stat.name}</div>
                        <div
                          style={{
                            fontWeight: 900,
                            fontSize: 14,
                            lineHeight: "18px",
                            fontFamily: "'Inter', 'Arial Black', sans-serif",
                          }}
                        >
                          {stat.value}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ ...celLabel, marginBottom: 6 }}>Obtained From</div>
                  <p
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      fontSize: 14,
                      lineHeight: 1.5,
                      padding: "10px 12px",
                      border: `3px solid ${INK}`,
                      background: "#fff",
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
