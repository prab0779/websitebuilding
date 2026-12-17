import React, { useState, useMemo, useEffect } from "react";
import { Search, Eye } from "lucide-react";
import { DisplayAd } from "./DisplayAd";
import { CreateTradeAdModal } from "./CreateTradeAd";
import { useTradeAds } from "../hooks/useTradeAds";
import { useAuth } from "../contexts/AuthContext";
import { Item } from "../types/Item";
import { getItemImageUrl } from "../lib/supabase";
import {
  INK,
  PAPER,
  PAPER_WARM,
  RED,
  GOLD,
  FONT_DISPLAY,
  FONT_HEAVY,
  cutoutButton,
  paperLift,
  tiltFor,
  PaperGrain,
  WashiTape,
} from "../Shared/cutout";

interface TradeAdsPageProps {
  items: Item[];
}

export const TradeAdsPage: React.FC<TradeAdsPageProps> = ({ items }) => {
  const { user, signInWithDiscord } = useAuth();

  const {
    tradeAds,
    loading,
    page,
    totalPages,
    setPage,
    total,
    createTradeAd
  } = useTradeAds();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const lightweightItems = useMemo(
    () =>
      items.map(i => ({
        name: i.name,
        emoji: i.emoji,
        category: i.category,
        value: i.value
      })),
    [items]
  );

  const filteredTradeAds = useMemo(() => {
    const q = debouncedSearch.toLowerCase();

    return tradeAds.filter(ad =>
      !q ||
      ad.authorName.toLowerCase().includes(q) ||
      ad.itemsOffering.some(i => i.itemName.toLowerCase().includes(q)) ||
      ad.itemsWanted.some(i => i.itemName.toLowerCase().includes(q))
    );
  }, [tradeAds, debouncedSearch]);

  const renderItemIcon = (emoji: string, name: string) => {
    if (!emoji) return <span>👹</span>;

    if (
      emoji.startsWith("/") ||
      emoji.startsWith("./") ||
      emoji.startsWith("http")
    ) {
      return (
        <img
          src={getItemImageUrl(emoji)}
          alt={name}
          loading="lazy"
          width={48}
          height={48}
          className="w-12 h-12 object-contain"
        />
      );
    }

    return <span className="text-xl">{emoji}</span>;
  };

  const getRelativeTime = (d: string) => {
    const diff = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  if (loading) {
    return (
      <div
        className="text-center py-12"
        style={{ fontFamily: FONT_DISPLAY, fontSize: 16, textTransform: "uppercase", color: INK, opacity: 0.6 }}
      >
        Loading...
      </div>
    );
  }

  const ItemStrip: React.FC<{ title: string; items: { itemName: string; emoji: string; quantity: number }[] }> = ({
    title,
    items: stripItems,
  }) => (
    <div>
      <div className="flex justify-between mb-2 items-center">
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 13,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: RED,
          }}
        >
          {title}
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, color: INK, opacity: 0.55 }}>
          {stripItems.length} items
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        {stripItems.map((i, idx) => (
          <div
            key={`${i.itemName}-${idx}`}
            className="relative p-2 sm:p-3 flex flex-col items-center justify-start"
            style={{
              boxSizing: "border-box",
              width: 104,
              height: 132,
              flex: "0 0 104px",
              background: PAPER,
              border: `2px solid ${INK}`,
              boxShadow: `2px 2px 0 ${INK}`,
              transform: `rotate(${tiltFor(i.itemName) * 2}deg)`,
            }}
          >
            <span
              className="flex items-center justify-center"
              style={{ width: 48, height: 48, marginTop: 8 }}
            >
              {renderItemIcon(i.emoji, i.itemName)}
            </span>
            <p
              className="w-full text-center mt-1 px-0.5"
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 10,
                lineHeight: 1.25,
                textTransform: "uppercase",
                color: INK,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {i.itemName}
            </p>
            {i.quantity > 1 && (
              <span
                className="absolute top-1 left-1"
                style={{
                  fontFamily: FONT_HEAVY,
                  fontSize: 9,
                  lineHeight: 1,
                  padding: "2px 4px",
                  background: GOLD,
                  color: INK,
                  border: `1px solid ${INK}`,
                }}
              >
                x{i.quantity}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="max-w-5xl mx-auto px-6 pt-32 pb-16 text-center relative"
      style={{ color: INK, fontFamily: "Arial, sans-serif" }}
    >
      <PaperGrain />

      <h1
        className="leading-none"
        style={{
          fontFamily: FONT_HEAVY,
          fontSize: "clamp(2.2rem, 6vw, 3.6rem)",
          margin: 0,
          transform: "rotate(-2deg)",
          position: "relative",
        }}
      >
        Trade{" "}
        <span
          style={{
            display: "inline-block",
            fontFamily: FONT_DISPLAY,
            color: PAPER,
            background: INK,
            padding: "0 0.09em",
            transform: "rotate(3deg) skew(-6deg)",
          }}
        >
          Ads
        </span>
      </h1>

      <p
        className="mt-5 max-w-xl mx-auto"
        style={{ fontWeight: 700, color: INK, opacity: 0.75, fontSize: 15, lineHeight: 1.55 }}
      >
        Browse and post trade offers from players. Find upgrades, downgrades, and fair
        deals.
      </p>

      <div className="mt-6 mb-8">
        <button
          onClick={() =>
            !user ? signInWithDiscord() : setShowCreateForm(true)
          }
          onMouseOver={(e) => paperLift(e, true)}
          onMouseOut={(e) => paperLift(e, false)}
          style={cutoutButton({ background: GOLD, color: INK, fontSize: 13 })}
        >
          {user ? "Post Trade Ad" : "Login with Discord"}
        </button>
      </div>

      <div
        className="p-4 flex gap-4 mb-10 relative"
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
            className="w-full"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              boxSizing: "border-box",
              height: 40,
              paddingLeft: 34,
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

        <div
          className="flex items-center px-3 gap-1.5"
          style={{
            fontFamily: FONT_HEAVY,
            fontSize: 13,
            background: INK,
            color: PAPER_WARM,
            border: `2px solid ${INK}`,
          }}
        >
          <Eye className="w-4 h-4" />
          {total}
        </div>
      </div>

      {(() => {
        const AD_EVERY = 6;
        const sections: React.ReactNode[] = [];
        let adKey = 0;

        const renderCard = (ad: typeof filteredTradeAds[0]) => {
          const tilt = tiltFor(ad.id) * 1.4;

          return (
            <div
              className="p-4 sm:p-6 space-y-4 relative text-left"
              style={{
                background: "#fff",
                border: `3px solid ${INK}`,
                boxShadow: `5px 5px 0 ${INK}`,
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
                el.style.boxShadow = `5px 5px 0 ${INK}`;
              }}
            >
              <div className="flex items-center gap-2">
                <img
                  src={ad.authorAvatar ?? ""}
                  className="w-8 h-8 rounded-full object-cover"
                  style={{ border: `2px solid ${INK}` }}
                  alt={ad.authorName}
                />
                <div>
                  <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, textTransform: "uppercase", letterSpacing: "0.02em", margin: 0 }}>
                    {ad.authorName}
                  </p>
                  <p style={{ fontSize: 11, fontWeight: 700, color: INK, opacity: 0.5, margin: 0 }}>
                    {getRelativeTime(ad.createdAt)}
                  </p>
                </div>
              </div>

              <ItemStrip title="Offering" items={ad.itemsOffering} />
              <ItemStrip title="Looking For" items={ad.itemsWanted} />
            </div>
          );
        };

        for (let i = 0; i < filteredTradeAds.length; i += AD_EVERY) {
          const batch = filteredTradeAds.slice(i, i + AD_EVERY);
          sections.push(
            <div key={`batch-${i}`} className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {batch.map((ad) => (
                <div key={ad.id} style={{ position: "relative" }}>
                  <WashiTape rotate={-3} color={GOLD} left={16} />
                  {renderCard(ad)}
                </div>
              ))}
            </div>
          );
          if (i + AD_EVERY < filteredTradeAds.length) {
            sections.push(<DisplayAd key={`ad-${adKey++}`} className="my-6" />);
          }
        }

        return sections;
      })()}

      {filteredTradeAds.length === 0 && (
        <p
          style={{
            padding: "40px 20px",
            fontFamily: FONT_DISPLAY,
            fontSize: 16,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: INK,
            opacity: 0.6,
          }}
        >
          No trade ads found.
        </p>
      )}

      <div className="flex justify-center items-center gap-3 pt-10">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          style={cutoutButton({
            padding: "8px 14px",
            fontSize: 11,
            background: page === 1 ? "#d8d2c4" : INK,
            cursor: page === 1 ? "not-allowed" : "pointer",
          })}
        >
          Prev
        </button>

        <span style={{ fontFamily: FONT_HEAVY, fontSize: 13 }}>
          {page} / {totalPages}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          style={cutoutButton({
            padding: "8px 14px",
            fontSize: 11,
            background: page === totalPages ? "#d8d2c4" : INK,
            cursor: page === totalPages ? "not-allowed" : "pointer",
          })}
        >
          Next
        </button>
      </div>

      {showCreateForm && user && (
        <CreateTradeAdModal
          items={lightweightItems}
          tags={[]}
          onClose={() => setShowCreateForm(false)}
          onSubmit={createTradeAd}
          authorName={user.user_metadata?.name || "User"}
          authorAvatar={user.user_metadata?.avatar_url || null}
        />
      )}
    </div>
  );
};
