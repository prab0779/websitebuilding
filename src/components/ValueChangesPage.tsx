import React, { useState, useMemo, useEffect } from "react";
import { Search, TrendingUp, TrendingDown } from "lucide-react";
import { useValueChanges } from "../hooks/useValueChanges";
import { getItemImageUrl } from "../lib/supabase";
import {
  INK,
  PAPER,
  PAPER_WARM,
  RED,
  GOLD,
  FONT_DISPLAY,
  FONT_HEAVY,
  tiltFor,
  PaperGrain,
} from "../Shared/cutout";

export const ValueChangesPage: React.FC = () => {
  const { valueChanges, loading, error } = useValueChanges();

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedChangeType, setSelectedChangeType] = useState<string>("");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 250);

    return () => clearTimeout(t);
  }, [searchTerm]);

  const filteredChanges = useMemo(() => {
    const search = debouncedSearch.toLowerCase();

    return valueChanges.filter((change) => {
      const matchesSearch = change.itemName
        .toLowerCase()
        .includes(search);

      const matchesType =
        !selectedChangeType || change.changeType === selectedChangeType;

      return matchesSearch && matchesType;
    });
  }, [valueChanges, debouncedSearch, selectedChangeType]);

  if (error) {
    return (
      <div className="max-w-6xl mx-auto mt-20 text-center">
        <p style={{ fontFamily: FONT_HEAVY, fontSize: 14, color: RED }}>{error}</p>
      </div>
    );
  }

  return (
    <div
      className="max-w-6xl mx-auto px-4 py-14 mt-20 space-y-10 relative"
      style={{ color: INK, fontFamily: "Arial, sans-serif" }}
    >
      <PaperGrain />

      <div className="text-center mt-16">
        <h1
          className="leading-none"
          style={{
            fontFamily: FONT_HEAVY,
            fontSize: "clamp(2.2rem, 6vw, 3.4rem)",
            margin: 0,
            transform: "rotate(-2deg)",
          }}
        >
          Value{" "}
          <span
            style={{
              display: "inline-block",
              fontFamily: FONT_DISPLAY,
              color: PAPER,
              background: RED,
              padding: "0 0.09em",
              transform: "rotate(3deg) skew(-6deg)",
              boxShadow: `4px 4px 0 ${INK}`,
            }}
          >
            Changes
          </span>
        </h1>

        <p
          className="mt-4 text-sm"
          style={{ fontWeight: 700, color: INK, opacity: 0.75 }}
        >
          Track item value updates and market trends
        </p>
      </div>

      <div
        className="p-4 flex flex-col lg:flex-row gap-4"
        style={{
          background: PAPER_WARM,
          border: `3px solid ${INK}`,
          boxShadow: `5px 5px 0 ${RED}`,
        }}
      >
        <div className="flex-1 relative">
          <Search
            size={16}
            strokeWidth={3}
            style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: INK, pointerEvents: "none" }}
          />

          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              boxSizing: "border-box",
              height: 42,
              paddingLeft: 36,
              paddingRight: 12,
              border: `2px solid ${INK}`,
              background: "#fff",
              fontFamily: FONT_HEAVY,
              fontSize: 12,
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

        <select
          value={selectedChangeType}
          onChange={(e) => setSelectedChangeType(e.target.value)}
          style={{
            height: 42,
            boxSizing: "border-box",
            padding: "0 12px",
            fontFamily: FONT_HEAVY,
            fontSize: 12,
            color: INK,
            background: PAPER_WARM,
            border: `2px solid ${INK}`,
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
          <option value="">All</option>
          <option value="increase">Increase</option>
          <option value="decrease">Decrease</option>
        </select>
      </div>

      {loading ? (
        <p
          className="text-center py-16"
          style={{ fontFamily: FONT_DISPLAY, fontSize: 16, textTransform: "uppercase", color: INK, opacity: 0.6 }}
        >
          Loading...
        </p>
      ) : filteredChanges.length === 0 ? (
        <p
          className="text-center py-16"
          style={{ fontFamily: FONT_DISPLAY, fontSize: 16, textTransform: "uppercase", color: INK, opacity: 0.6 }}
        >
          No changes found
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredChanges.map((change) => {
            const up = change.changeType === "increase";
            const tilt = tiltFor(String(change.id)) * 1.5;

            return (
              <div
                key={change.id}
                className="p-4"
                style={{
                  background: "#fff",
                  border: `2px solid ${INK}`,
                  boxShadow: `4px 4px 0 ${INK}`,
                  transform: `rotate(${tilt}deg)`,
                  transition: "transform 200ms ease-out, box-shadow 200ms ease-out",
                }}
                onMouseOver={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = "rotate(0deg) translateY(-3px)";
                  el.style.boxShadow = `6px 6px 0 ${up ? GOLD : RED}`;
                }}
                onMouseOut={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = `rotate(${tilt}deg)`;
                  el.style.boxShadow = `4px 4px 0 ${INK}`;
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      background: PAPER,
                      border: `2px solid ${INK}`,
                      transform: "rotate(-2deg)",
                    }}
                  >
                    {(() => {
                      if (!change.emoji || typeof change.emoji !== "string") {
                        return <span className="text-lg">👹</span>;
                      }
                      if (
                        change.emoji.startsWith("/") ||
                        change.emoji.startsWith("./") ||
                        change.emoji.startsWith("http")
                      ) {
                        return (
                          <img
                            src={getItemImageUrl(change.emoji)}
                            alt={change.itemName}
                            width={28}
                            height={28}
                            loading="lazy"
                            className="w-7 h-7 object-contain"
                            style={{ imageRendering: "pixelated" }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        );
                      }
                      return <span className="text-lg">{change.emoji}</span>;
                    })()}
                  </span>

                  <span
                    className="truncate"
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 13,
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {change.itemName}
                  </span>
                </div>

                <div
                  className="p-2 flex items-center justify-center"
                  style={{ background: PAPER, border: `2px dashed ${INK}` }}
                >
                  <span style={{ fontFamily: FONT_HEAVY, fontSize: 12, color: INK, opacity: 0.65 }}>
                    {change.oldValue}
                  </span>

                  <span className="mx-2" style={{ color: INK, opacity: 0.5 }}>→</span>

                  <span
                    className="inline-flex items-center gap-1 px-1.5"
                    style={{
                      fontFamily: FONT_HEAVY,
                      fontSize: 12,
                      color: up ? "#1e7a3c" : RED,
                      background: up ? "#e5f7ea" : "#fdeceb",
                      border: `1px solid ${INK}`,
                    }}
                  >
                    {up ? (
                      <TrendingUp size={12} strokeWidth={3} />
                    ) : (
                      <TrendingDown size={12} strokeWidth={3} />
                    )}
                    {change.newValue}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
