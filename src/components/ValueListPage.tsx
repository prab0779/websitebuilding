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
import SplitText from "../Shared/SplitText";
import BlurText from "../Shared/BlurText";
import GradientText from "../Shared/GradientText";
import { DisplayAd } from "./DisplayAd";
import { getItemImageUrl } from "../lib/supabase";

const SCROLL_RATE = 300;
const PAGE_SIZE = 8;

const HEADING_FONT = "'Unbounded', sans-serif";
const BODY_FONT = "'Rajdhani', sans-serif";

const INK = "#fff4d8";
const FOG = "#bea674";
const BRIGHT = "#ffe89b";
const SURFACE = "#180c05";
const BORDER = "rgba(232,178,69,.18)";

type Currency = "viz" | "scroll";

const RARITY_COLORS: Record<string, string> = {
  Mythic: "#a0202e",
  Legendary: "#a75a18",
  Epic: "#7532a0",
  Rare: "#2469ac",
  Uncommon: "#0b7852",
  Common: "#5d5b42",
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

const labelStyle: React.CSSProperties = {
  fontFamily: BODY_FONT,
  fontSize: 10,
  lineHeight: "14px",
  fontWeight: 700,
  letterSpacing: ".12em",
  textTransform: "uppercase",
  color: FOG,
};

const headingStyle: React.CSSProperties = {
  fontFamily: HEADING_FONT,
  fontWeight: 500,
  color: INK,
  margin: 0,
  lineHeight: 1.15,
};

const panelStyle: React.CSSProperties = {
  boxSizing: "border-box",
  border: `1px solid ${BORDER}`,
  borderRadius: "22px 6px 22px 6px",
  background: "linear-gradient(150deg,rgba(54,29,11,.66),rgba(10,6,3,.96))",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,.04),0 14px 40px rgba(0,0,0,.18)",
};

const buttonStyle: React.CSSProperties = {
  fontFamily: BODY_FONT,
  fontSize: 11,
  lineHeight: "16px",
  fontWeight: 700,
  letterSpacing: ".1em",
  textTransform: "uppercase",
  color: BRIGHT,
  cursor: "pointer",
  padding: "8px 16px",
  border: `1px solid ${BORDER}`,
  borderRadius: "14px 5px 14px 5px",
  background: "rgba(0,0,0,.24)",
  display: "inline-flex",
  gap: 6,
  justifyContent: "center",
  alignItems: "center",
  minHeight: 34,
};

const TrendCell: React.FC<{ trend: Item["rateOfChange"] }> = ({ trend }) => {
  const icon =
    trend === "Rising" ? (
      <TrendingUp size={14} color="#7ddb8f" />
    ) : trend === "Falling" ? (
      <TrendingDown size={14} color="#e07070" />
    ) : (
      <Minus size={14} color={FOG} />
    );

  const color =
    trend === "Rising"
      ? "#7ddb8f"
      : trend === "Falling"
      ? "#e07070"
      : INK;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        border: "1px solid rgba(255,232,155,.35)",
        borderRadius: "20px 0 20px 0",
        padding: "2px 10px",
        fontSize: 10,
        fontWeight: 700,
        fontFamily: BODY_FONT,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color,
      }}
    >
      {icon}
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
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 7,
        minWidth: 0,
      }}
    >
      <span style={{ ...labelStyle, color: BRIGHT }}>{name}</span>
      <select
        value={value}
        onChange={(e) => change(e.target.value)}
        style={{
          width: "100%",
          height: 40,
          boxSizing: "border-box",
          padding: "0 13px",
          fontFamily: BODY_FONT,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: ".08em",
          textTransform: "uppercase",
          color: INK,
          background: "#0e0804",
          border: `1px solid ${BORDER}`,
          borderRadius: "14px 4px 14px 4px",
          colorScheme: "dark",
        }}
      >
        {options}
      </select>
    </label>
  );

  const inputStyle: React.CSSProperties = {
    width: "100%",
    minWidth: 0,
    height: 48,
    boxSizing: "border-box",
    padding: "0 16px 0 44px",
    border: `1px solid ${BORDER}`,
    borderRadius: "18px 4px 18px 4px",
    background: "linear-gradient(135deg,#281d0f,#120a04)",
    fontFamily: BODY_FONT,
    fontSize: 14,
    color: INK,
    outlineColor: "#e8b245",
  };

  const rangeStart = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filtered.length);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + 4);
    for (let i = Math.max(1, end - 4); i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const cols = "minmax(240px,1fr) 120px 118px 126px 128px 86px 84px";

  return (
    <div
      style={{
        fontFamily: BODY_FONT,
        color: INK,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 pb-16">
        {/* Heading (kept) */}
        <div className="text-center">
          <SplitText
            text="AoT:R Item Values"
            tag="h1"
            className="text-4xl sm:text-5xl font-extrabold text-[var(--gold-bright)] leading-tight min-h-[3rem]"
            delay={40}
            duration={0.8}
            ease="power3.out"
            splitType="chars"
            from={{ opacity: 0, y: 30 }}
            to={{ opacity: 1, y: 0 }}
          />

          <div className="h-0.5 w-20 bg-gradient-to-r from-[var(--gold-soft)] via-[var(--gold-bright)] to-transparent rounded-full mt-3 mx-auto" />

          <div className="mt-4">
            <BlurText
              text="Check current item values, demand, tax, prestige requirements, and trend before you trade."
              className="text-sm sm:text-base text-white/70"
              delay={120}
              animateBy="words"
            />
          </div>
        </div>

        {/* Search + currency switch */}
        <section
          aria-label="Search and filters"
          style={{ ...panelStyle, padding: 20, marginTop: 32 }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0,1.05fr) minmax(0,1.15fr) 348px",
              gap: 16,
              alignItems: "center",
            }}
            className="max-md:grid-cols-1 max-md:gap-4"
          >
            <div>
              <h2 style={{ ...headingStyle, fontSize: 36 }}>
                <GradientText variant="gold">Market Values</GradientText>
              </h2>
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: 14,
                  color: FOG,
                  lineHeight: "20px",
                }}
              >
                Search, sort, and compare current item values.
              </p>
            </div>

            <label
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 7,
                position: "relative",
              }}
            >
              <span style={labelStyle}>Find item</span>
              <div style={{ position: "relative" }}>
                <Search
                  size={16}
                  style={{
                    position: "absolute",
                    left: 16,
                    top: 16,
                    color: FOG,
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search names"
                  style={inputStyle}
                />
              </div>
            </label>

            <div>
              <div style={{ ...labelStyle, marginBottom: 7 }}>Display value as</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  gap: 4,
                  padding: 5,
                  border: `1px solid ${BORDER}`,
                  borderRadius: "20px 5px 20px 5px",
                  background: "rgba(0,0,0,.18)",
                  minHeight: 48,
                  boxSizing: "border-box",
                }}
              >
                {(["viz", "scroll"] as Currency[]).map((u) => (
                  <button
                    type="button"
                    key={u}
                    aria-pressed={currency === u}
                    onClick={() => setCurrency(u)}
                    style={{
                      ...buttonStyle,
                      padding: "5px 8px",
                      minHeight: 36,
                      borderColor:
                        currency === u ? "rgba(255,232,155,.28)" : "transparent",
                      background:
                        currency === u
                          ? "linear-gradient(#3b2b17,#211407)"
                          : "transparent",
                      color: currency === u ? INK : FOG,
                    }}
                  >
                    {u === "viz" ? <Gem size={16} color={BRIGHT} /> : <Coins size={16} color={BRIGHT} />}
                    {u === "viz" ? "Viz" : "Scrolls"}
                  </button>
                ))}
              </div>
              <p style={{ ...labelStyle, marginTop: 6, textAlign: "center" }}>
                1 Viz = 300 Scrolls
              </p>
            </div>
          </div>

          {/* Advanced filters */}
          <div
            style={{
              border: `1px solid ${BORDER}`,
              borderRadius: "20px 5px 20px 5px",
              marginTop: 18,
              padding: 12,
              background: "rgba(0,0,0,.1)",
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
                style={{
                  ...buttonStyle,
                  padding: 0,
                  border: 0,
                  background: "transparent",
                  flexDirection: "column",
                  alignItems: "start",
                  gap: 3,
                  minHeight: 32,
                }}
              >
                <span
                  style={{
                    display: "flex",
                    gap: 7,
                    alignItems: "center",
                    fontSize: 10,
                  }}
                >
                  Advanced filters {advancedOpen ? "▲" : "▼"}
                </span>
                <span style={labelStyle}>Sort, category, rarity &amp; more</span>
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    ...buttonStyle,
                    fontSize: 10,
                    borderRadius: 99,
                    padding: "6px 12px",
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            {advancedOpen && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,minmax(0,1fr))",
                  gap: 10,
                  marginTop: 12,
                  paddingTop: 14,
                  borderTop: `1px solid ${BORDER}`,
                }}
                className="max-md:grid-cols-2"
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
            ...panelStyle,
            padding: 12,
            overflow: "hidden",
            marginTop: 20,
          }}
        >
          <div className="hidden md:block">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: cols,
                alignItems: "center",
                padding: "17px 16px 21px",
                borderBottom: `1px solid ${BORDER}`,
                marginBottom: 10,
              }}
            >
              {[
                "Item",
                "Value",
                "Trend",
                "Tax",
                "Demand",
                "Prestige",
                "Details",
              ].map((t) => (
                <div
                  key={t}
                  style={{
                    ...labelStyle,
                    fontSize: 9,
                    textAlign: t === "Item" ? "left" : "center",
                  }}
                >
                  {t}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {pageItems.map((item, index) => {
                const rarity = getRarity(item);
                const tax = getTax(item);
                const rarityColor = RARITY_COLORS[rarity] || RARITY_COLORS.Common;
                const demandLabel =
                  item.demand >= 8 ? "High" : item.demand >= 5 ? "Medium" : "Low";
                const demandColor =
                  item.demand >= 8 ? "#7ddb8f" : item.demand >= 5 ? "#ffe89b" : "#e07070";

                return (
                  <article
                    key={item.id}
                    style={{
                      boxSizing: "border-box",
                      padding: "12px 16px",
                      minHeight: 80,
                      border:
                        "1px solid " +
                        (index === 0
                          ? "rgba(255,232,155,.45)"
                          : "rgba(232,178,69,.08)"),
                      borderRadius: "14px 4px 14px 4px",
                      background:
                        index === 0
                          ? "linear-gradient(120deg,rgba(255,232,155,.14),rgba(255,232,155,.04))"
                          : "rgba(0,0,0,.18)",
                      display: "grid",
                      gridTemplateColumns: cols,
                      alignItems: "center",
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
                          width: 48,
                          height: 48,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          background: `linear-gradient(145deg,${rarityColor},#090503)`,
                          clipPath:
                            "polygon(50% 0%,95% 25%,95% 75%,50% 100%,5% 75%,5% 25%)",
                        }}
                      >
                        <ItemImage item={item} size={40} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <h3
                          style={{
                            ...headingStyle,
                            fontSize: 18,
                            lineHeight: 1.25,
                            marginBottom: 5,
                          }}
                        >
                          {item.name}
                        </h3>
                        <span
                          style={{
                            display: "inline-flex",
                            justifyContent: "center",
                            minWidth: 64,
                            padding: "4px 12px",
                            fontSize: 10,
                            lineHeight: "14px",
                            fontWeight: 700,
                            letterSpacing: ".08em",
                            textTransform: "uppercase",
                            border: "1px solid rgba(255,255,255,.3)",
                            borderRadius: 99,
                            background: `linear-gradient(#1e130a,${rarityColor})`,
                            color: INK,
                          }}
                        >
                          {rarity}
                        </span>
                      </div>
                    </div>

                    <div style={{ textAlign: "center", fontSize: 14 }}>
                      <span
                        style={{
                          display: "inline-flex",
                          gap: 5,
                          alignItems: "center",
                          whiteSpace: "nowrap",
                          fontWeight: 700,
                          color: INK,
                        }}
                      >
                        {currency === "viz" ? (
                          <Gem size={15} color={BRIGHT} />
                        ) : (
                          <Coins size={15} color={BRIGHT} />
                        )}
                        {formatValue(item.value)}
                        <span
                          style={{
                            ...labelStyle,
                            fontSize: 9,
                            textTransform: "none",
                            letterSpacing: 0,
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
                        fontWeight: 700,
                      }}
                    >
                      {tax.value > 0 ? (
                        <>
                          {tax.label === "Gem Tax" ? (
                            <Gem size={15} color={BRIGHT} />
                          ) : (
                            <Coins size={15} color={BRIGHT} />
                          )}
                          {(currency === "scroll"
                            ? tax.value * SCROLL_RATE
                            : tax.value
                          ).toLocaleString()}
                        </>
                      ) : (
                        <span style={{ color: FOG }}>None</span>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 2,
                        fontSize: 14,
                      }}
                    >
                      <span style={{ fontWeight: 700, color: demandColor }}>
                        {item.demand}/10 {demandLabel}
                      </span>
                      <span
                        style={{
                          display: "block",
                          height: 3,
                          width: 70,
                          background: "rgba(232,178,69,.1)",
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            height: 3,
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
                        fontWeight: 700,
                      }}
                    >
                      <Crown size={15} color={BRIGHT} />P{item.prestige}
                    </div>

                    <div style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => setDetailsItem(item)}
                        style={{
                          ...buttonStyle,
                          minHeight: 30,
                          padding: "5px 12px",
                          fontSize: 10,
                          background: "linear-gradient(#12311c,#071b10)",
                          borderColor: "rgba(107,193,128,.35)",
                          color: "#c4f2ca",
                        }}
                      >
                        <Info size={12} />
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
                    color: FOG,
                  }}
                >
                  No matching items. Try another search or clear your filters.
                </p>
              )}
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {pageItems.map((item, index) => {
              const rarity = getRarity(item);
              const tax = getTax(item);
              const rarityColor = RARITY_COLORS[rarity] || RARITY_COLORS.Common;
              const demandLabel =
                item.demand >= 8 ? "High" : item.demand >= 5 ? "Medium" : "Low";
              const demandColor =
                item.demand >= 8 ? "#7ddb8f" : item.demand >= 5 ? "#ffe89b" : "#e07070";

              return (
                <article
                  key={item.id}
                  style={{
                    boxSizing: "border-box",
                    padding: 12,
                    border:
                      "1px solid " +
                      (index === 0
                        ? "rgba(255,232,155,.45)"
                        : "rgba(232,178,69,.08)"),
                    borderRadius: "14px 4px 14px 4px",
                    background:
                      index === 0
                        ? "linear-gradient(120deg,rgba(255,232,155,.14),rgba(255,232,155,.04))"
                        : "rgba(0,0,0,.18)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        width: 48,
                        height: 48,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        background: `linear-gradient(145deg,${rarityColor},#090503)`,
                        clipPath:
                          "polygon(50% 0%,95% 25%,95% 75%,50% 100%,5% 75%,5% 25%)",
                      }}
                    >
                      <ItemImage item={item} size={40} />
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3 style={{ ...headingStyle, fontSize: 16, marginBottom: 5 }}>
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
                        <span
                          style={{
                            display: "inline-flex",
                            padding: "4px 12px",
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: ".08em",
                            textTransform: "uppercase",
                            border: "1px solid rgba(255,255,255,.3)",
                            borderRadius: 99,
                            background: `linear-gradient(#1e130a,${rarityColor})`,
                            color: INK,
                          }}
                        >
                          {rarity}
                        </span>
                        <TrendCell trend={item.rateOfChange} />
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3,minmax(0,1fr))",
                      gap: "10px 6px",
                      alignItems: "center",
                      fontSize: 13,
                      marginTop: 12,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700 }}>
                      {currency === "viz" ? (
                        <Gem size={14} color={BRIGHT} />
                      ) : (
                        <Coins size={14} color={BRIGHT} />
                      )}
                      {formatValue(item.value)}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700 }}>
                      {tax.value > 0 ? (
                        <>
                          {tax.label === "Gem Tax" ? (
                            <Gem size={14} color={BRIGHT} />
                          ) : (
                            <Coins size={14} color={BRIGHT} />
                          )}
                          {(currency === "scroll"
                            ? tax.value * SCROLL_RATE
                            : tax.value
                          ).toLocaleString()}
                        </>
                      ) : (
                        <span style={{ color: FOG }}>No tax</span>
                      )}
                    </div>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700, color: demandColor }}
                    >
                      <Flame size={14} color={demandColor} />
                      {item.demand}/10 {demandLabel}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700 }}>
                      <Crown size={14} color={BRIGHT} />
                      P{item.prestige}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <button
                        type="button"
                        onClick={() => setDetailsItem(item)}
                        style={{
                          ...buttonStyle,
                          minHeight: 30,
                          padding: "5px 12px",
                          fontSize: 10,
                          background: "linear-gradient(#12311c,#071b10)",
                          borderColor: "rgba(107,193,128,.35)",
                          color: "#c4f2ca",
                        }}
                      >
                        <Info size={12} />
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
                  color: FOG,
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
              borderTop: `1px solid ${BORDER}`,
              marginTop: 12,
              paddingTop: 16,
              paddingBottom: 4,
              minHeight: 66,
              boxSizing: "border-box",
            }}
          >
            <span style={labelStyle}>
              Showing {rangeStart}-{rangeEnd} of {filtered.length}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                style={{
                  ...buttonStyle,
                  borderRadius: 99,
                  padding: "7px 12px",
                  opacity: safePage <= 1 ? 0.35 : 1,
                }}
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              <span style={{ ...labelStyle, color: INK }}>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                style={{
                  ...buttonStyle,
                  borderRadius: 99,
                  padding: "7px 12px",
                  opacity: safePage >= totalPages ? 0.35 : 1,
                }}
              >
                Next
                <ChevronRight size={14} />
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setDetailsItem(null)}
          >
            <div
              className="w-full max-w-md"
              style={{
                ...panelStyle,
                background: SURFACE,
                boxShadow: "0 24px 100px rgba(0,0,0,.8)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "start",
                  justifyContent: "space-between",
                  gap: 16,
                  padding: 24,
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                <h3 style={{ ...headingStyle, fontSize: 26 }}>
                  {detailsItem.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setDetailsItem(null)}
                  aria-label="Close details"
                  style={{
                    ...buttonStyle,
                    padding: 8,
                    minWidth: 34,
                    borderRadius: 99,
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <span
                    style={{
                      width: 104,
                      height: 104,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      background: `linear-gradient(145deg,${
                        RARITY_COLORS[getRarity(detailsItem)] || RARITY_COLORS.Common
                      },#090503)`,
                      clipPath:
                        "polygon(50% 0%,95% 25%,95% 75%,50% 100%,5% 75%,5% 25%)",
                    }}
                  >
                    <ItemImage item={detailsItem} size={88} />
                  </span>
                  <div>
                    <span
                      style={{
                        display: "inline-flex",
                        padding: "4px 12px",
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: ".08em",
                        textTransform: "uppercase",
                        border: "1px solid rgba(255,255,255,.3)",
                        borderRadius: 99,
                        background: `linear-gradient(#1e130a,${
                          RARITY_COLORS[getRarity(detailsItem)] || RARITY_COLORS.Common
                        })`,
                        color: INK,
                      }}
                    >
                      {getRarity(detailsItem)}
                    </span>
                    <div style={{ fontSize: 22, marginTop: 12, fontWeight: 700 }}>
                      {currency === "viz" ? (
                        <Gem size={20} color={BRIGHT} />
                      ) : (
                        <Coins size={20} color={BRIGHT} />
                      )}{" "}
                      {formatValue(detailsItem.value)}{" "}
                      <span style={{ ...labelStyle, fontSize: 12 }}>{currencyUnit}</span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                    gap: 10,
                  }}
                >
                  {[
                    {
                      name: getTax(detailsItem).label,
                      value: getTax(detailsItem).value,
                      icon: getTax(detailsItem).label === "Gem Tax" ? <Gem size={18} color={BRIGHT} /> : <Coins size={18} color={BRIGHT} />,
                    },
                    {
                      name: "Demand",
                      value: `${detailsItem.demand}/10`,
                      icon: <Flame size={18} color={BRIGHT} />,
                    },
                    {
                      name: "Prestige",
                      value: `P${detailsItem.prestige}`,
                      icon: <Crown size={18} color={BRIGHT} />,
                    },
                    {
                      name: "Trend",
                      value: detailsItem.rateOfChange,
                      icon:
                        detailsItem.rateOfChange === "Rising" ? (
                          <TrendingUp size={18} color="#7ddb8f" />
                        ) : detailsItem.rateOfChange === "Falling" ? (
                          <TrendingDown size={18} color="#e07070" />
                        ) : (
                          <Minus size={18} color={FOG} />
                        ),
                    },
                    {
                      name: "Status",
                      value: detailsItem.status,
                      icon: <Info size={18} color={BRIGHT} />,
                    },
                  ].map((stat) => (
                    <div
                      key={stat.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 9,
                        padding: "8px 12px",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px 4px 14px 4px",
                        background: "rgba(0,0,0,.16)",
                        minWidth: 0,
                        boxSizing: "border-box",
                        minHeight: 48,
                      }}
                    >
                      {stat.icon}
                      <div>
                        <div
                          style={{
                            ...labelStyle,
                            fontSize: 9,
                            lineHeight: "12px",
                            letterSpacing: ".1em",
                          }}
                        >
                          {stat.name}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14, lineHeight: "18px" }}>
                          {stat.value || "None"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ ...labelStyle, marginBottom: 6 }}>Obtained From</div>
                  <p
                    style={{
                      margin: 0,
                      color: FOG,
                      fontSize: 15,
                      lineHeight: 1.5,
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
