import React, { useMemo, useState } from "react";
import { Plus, X, Search } from "lucide-react";
import { GameIcon } from "./GameIcon";
import { Item, TradeItem, TradeCalculation } from "../types/Item";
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
} from "../Shared/cutout";

interface TradeCalculatorProps {
  items: Item[];
}

const cellStyle = (filled: boolean): React.CSSProperties => ({
  border: `2px solid ${INK}`,
  background: filled ? "#fff" : PAPER,
  boxShadow: `3px 3px 0 ${INK}`,
});

export const TradeCalculator: React.FC<TradeCalculatorProps> = ({ items }) => {
  const [itemsSent, setItemsSent] = useState<TradeItem[]>([]);
  const [itemsReceived, setItemsReceived] = useState<TradeItem[]>([]);
  const [showSentModal, setShowSentModal] = useState(false);
  const [showReceivedModal, setShowReceivedModal] = useState(false);

  const addItem = (item: Item, type: "sent" | "received") => {
    const tradeItem: TradeItem = { item, quantity: 1 };
    if (type === "sent") {
      setItemsSent((prev) => [...prev, tradeItem]);
      setShowSentModal(false);
    } else {
      setItemsReceived((prev) => [...prev, tradeItem]);
      setShowReceivedModal(false);
    }
  };

  const removeItem = (index: number, type: "sent" | "received") => {
    if (type === "sent") setItemsSent((prev) => prev.filter((_, i) => i !== index));
    else setItemsReceived((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuantity = (index: number, quantity: number, type: "sent" | "received") => {
    const q = Math.min(999, Math.max(1, quantity));
    if (type === "sent") {
      setItemsSent((prev) => prev.map((t, i) => (i === index ? { ...t, quantity: q } : t)));
    } else {
      setItemsReceived((prev) =>
        prev.map((t, i) => (i === index ? { ...t, quantity: q } : t))
      );
    }
  };

  const calculation: TradeCalculation = useMemo(() => {
    const totalValueSent = itemsSent.reduce((t, { item, quantity }) => t + item.value * quantity, 0);
    const totalValueReceived = itemsReceived.reduce(
      (t, { item, quantity }) => t + item.value * quantity,
      0
    );

    const sentGemTax = itemsSent.reduce((t, { item, quantity }) => t + (item.gemTax || 0) * quantity, 0);
    const sentGoldTax = itemsSent.reduce((t, { item, quantity }) => t + (item.goldTax || 0) * quantity, 0);

    const receivedGemTax = itemsReceived.reduce(
      (t, { item, quantity }) => t + (item.gemTax || 0) * quantity,
      0
    );
    const receivedGoldTax = itemsReceived.reduce(
      (t, { item, quantity }) => t + (item.goldTax || 0) * quantity,
      0
    );

    const totalGemTax = receivedGemTax - sentGemTax;
    const totalGoldTax = receivedGoldTax - sentGoldTax;

    return {
      itemsSent,
      itemsReceived,
      totalValueSent,
      totalValueReceived,
      totalGemTax,
      totalGoldTax,
      netGainLoss: totalValueReceived - totalValueSent,
      sentGemTax,
      sentGoldTax,
      receivedGemTax,
      receivedGoldTax,
    };
  }, [itemsSent, itemsReceived]);

  const resetAll = () => {
    setItemsSent([]);
    setItemsReceived([]);
  };

  const renderItemIcon = (emoji: string, itemName: string) => {
    if (!emoji || typeof emoji !== "string") return <span className="text-4xl leading-none">👹</span>;

    if (emoji.startsWith("/") || emoji.startsWith("./") || emoji.startsWith("http")) {
      return (
        <img
          src={getItemImageUrl(emoji)}
          alt={itemName}
          className="w-full h-full object-contain"
          style={{ imageRendering: "pixelated" }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      );
    }

    return <span className="text-4xl leading-none">{emoji}</span>;
  };

  const diff = calculation.totalValueReceived - calculation.totalValueSent;
  const hasTrade = calculation.totalValueSent > 0 || calculation.totalValueReceived > 0;

  const tradeLabel = !hasTrade
    ? ""
    : diff === 0
    ? "FAIR TRADE"
    : diff > 0
    ? "YOU WIN"
    : "YOU LOSE";

  const maxSpan = Math.max(1, Math.max(calculation.totalValueSent, calculation.totalValueReceived));
  const normalized = hasTrade ? diff / maxSpan : 0;
  const pct = Math.max(0, Math.min(100, 50 + normalized * 50));

  const StatusPill = () => {
    if (!tradeLabel) return null;

    const bg = tradeLabel === "FAIR TRADE" ? "#2ecc71" : tradeLabel === "YOU WIN" ? "#2ecc71" : RED;
    const fg = tradeLabel === "FAIR TRADE" ? INK : "#fff";

    return (
      <div className="w-full text-center py-3">
        <span
          className="inline-flex items-center gap-2 justify-center px-6 py-2"
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 18,
            letterSpacing: "0.06em",
            border: `3px solid ${INK}`,
            background: bg,
            color: fg,
            transform: "rotate(-2deg) skew(-5deg)",
            boxShadow: `4px 4px 0 ${INK}`,
          }}
        >
          {tradeLabel}
        </span>
      </div>
    );
  };

  const ItemModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSelect: (item: Item) => void;
    title: string;
  }> = ({ isOpen, onClose, onSelect, title }) => {
    const [searchTerm, setSearchTerm] = useState("");

    if (!isOpen) return null;

    const filtered = items
      .filter((i) => i.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => b.value - a.value);

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(16,15,18,0.6)" }}
        onClick={onClose}
      >
        <div
          className="w-full max-w-lg"
          style={{
            background: PAPER_WARM,
            border: `3px solid ${INK}`,
            boxShadow: `8px 8px 0 ${RED}`,
            transform: "rotate(-0.8deg)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: `3px solid ${INK}`, background: INK }}
          >
            <h3
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 20,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                color: PAPER_WARM,
                margin: 0,
                transform: "skew(-6deg)",
              }}
            >
              {title}
            </h3>
            <button
              onClick={onClose}
              style={cutoutButton({ padding: 6, minWidth: 38, background: RED })}
            >
              <X size={16} strokeWidth={3} />
            </button>
          </div>

          <div className="p-5">
            <div className="relative mb-4">
              <Search
                size={16}
                strokeWidth={3}
                style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: INK, pointerEvents: "none" }}
              />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search items..."
                style={{
                  width: "100%",
                  height: 42,
                  boxSizing: "border-box",
                  border: `2px solid ${INK}`,
                  background: "#fff",
                  paddingLeft: 36,
                  paddingRight: 12,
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

            <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1">
              {filtered.map((it) => {
                const tilt = tiltFor(it.id) * 1.5;
                return (
                  <button
                    key={it.id}
                    onClick={() => onSelect(it)}
                    className="w-full px-3 py-2.5 flex items-center gap-3 text-left"
                    style={{
                      border: `2px solid ${INK}`,
                      background: "#fff",
                      boxShadow: `3px 3px 0 ${INK}`,
                      transform: `rotate(${tilt}deg)`,
                      transition: "transform 150ms ease-out, box-shadow 150ms ease-out",
                    }}
                    onMouseOver={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = "rotate(0deg) translateX(3px)";
                      el.style.boxShadow = `5px 5px 0 ${RED}`;
                    }}
                    onMouseOut={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = `rotate(${tilt}deg)`;
                      el.style.boxShadow = `3px 3px 0 ${INK}`;
                    }}
                  >
                    <div
                      className="w-10 h-10 flex items-center justify-center overflow-hidden flex-shrink-0"
                      style={{ background: PAPER, border: `2px solid ${INK}` }}
                    >
                      {renderItemIcon(it.emoji, it.name)}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div
                        style={{
                          fontFamily: FONT_DISPLAY,
                          fontSize: 14,
                          textTransform: "uppercase",
                          letterSpacing: "0.02em",
                          color: INK,
                          lineHeight: 1.15,
                        }}
                      >
                        {it.name}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: INK, opacity: 0.55 }}>
                        {it.category}
                      </div>
                    </div>
                    <div
                      className="flex-shrink-0"
                      style={{ fontFamily: FONT_HEAVY, fontSize: 12, color: INK }}
                    >
                      {it.value.toLocaleString()} Viz
                    </div>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div
                  className="text-center py-8"
                  style={{ fontFamily: FONT_DISPLAY, fontSize: 14, textTransform: "uppercase", color: INK, opacity: 0.6 }}
                >
                  No items found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const Side: React.FC<{ side: "sent" | "received" }> = ({ side }) => {
    const selected = side === "sent" ? itemsSent : itemsReceived;
    const openModal = () => (side === "sent" ? setShowSentModal(true) : setShowReceivedModal(true));

    const value = side === "sent" ? calculation.totalValueSent : calculation.totalValueReceived;
    const gemTax = side === "sent" ? calculation.sentGemTax : calculation.receivedGemTax;
    const goldTax = side === "sent" ? calculation.sentGoldTax : calculation.receivedGoldTax;

    const qtyBtn = (icon: string, onClick: () => void, disabled: boolean, label: string) => (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        style={{
          width: 22,
          height: 22,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_HEAVY,
          fontSize: 12,
          color: disabled ? "rgba(16,15,18,0.4)" : INK,
          background: PAPER_WARM,
          border: `2px solid ${INK}`,
          cursor: disabled ? "not-allowed" : "pointer",
        }}
        disabled={disabled}
        title={label}
      >
        {icon}
      </button>
    );

    return (
      <div className="p-1 sm:p-2">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 9 }, (_, idx) => {
            if (idx === 4) {
              return (
                <button
                  key={idx}
                  onClick={openModal}
                  onMouseOver={(e) => paperLift(e, true)}
                  onMouseOut={(e) => paperLift(e, false)}
                  className="aspect-square flex items-center justify-center"
                  style={{ ...cellStyle(false), background: GOLD, cursor: "pointer" }}
                  title="Add item"
                >
                  <Plus size={28} strokeWidth={3} style={{ color: INK }} />
                </button>
              );
            }

            const mapIndex = idx < 4 ? idx : idx - 1;
            const tradeItem = selected[mapIndex];

            return (
              <div
                key={idx}
                className="aspect-square relative overflow-hidden"
                style={{ ...cellStyle(!!tradeItem), transform: `rotate(${(idx % 2 ? 1 : -1) * 0.8}deg)` }}
              >
                {tradeItem ? (
                  <>
                    <button
                      onClick={() => removeItem(mapIndex, side)}
                      className="absolute top-1 right-1 z-10 p-0.5 sm:p-1"
                      style={{
                        background: RED,
                        border: `2px solid ${INK}`,
                        color: "#fff",
                        cursor: "pointer",
                      }}
                      title="Remove"
                    >
                      <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={3} />
                    </button>

                    <div className="h-full w-full p-1.5 sm:p-3 flex flex-col items-center justify-between">
                      <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                        <div className="w-9 h-9 sm:w-16 sm:h-16">
                          {renderItemIcon(tradeItem.item.emoji, tradeItem.item.name)}
                        </div>
                      </div>

                      <div className="w-full text-center shrink-0">
                        <div
                          className="w-full truncate"
                          style={{
                            fontFamily: FONT_DISPLAY,
                            fontSize: 11,
                            textTransform: "uppercase",
                            letterSpacing: "0.02em",
                            color: INK,
                          }}
                        >
                          {tradeItem.item.name}
                        </div>

                        <div className="mt-0.5 flex items-center justify-center gap-1">
                          {qtyBtn("-", () => updateQuantity(mapIndex, tradeItem.quantity - 1, side), tradeItem.quantity <= 1, "Decrease")}

                          <input
                            type="number"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            min={1}
                            max={999}
                            value={tradeItem.quantity}
                            onChange={(e) =>
                              updateQuantity(mapIndex, parseInt(e.target.value) || 1, side)
                            }
                            className="no-arrows"
                            style={{
                              width: 38,
                              height: 22,
                              boxSizing: "border-box",
                              textAlign: "center" as const,
                              fontFamily: FONT_HEAVY,
                              fontSize: 11,
                              color: INK,
                              background: PAPER_WARM,
                              border: `2px solid ${INK}`,
                              outline: "none",
                            }}
                          />

                          {qtyBtn("+", () => updateQuantity(mapIndex, tradeItem.quantity + 1, side), tradeItem.quantity >= 999, "Increase")}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-full w-full" />
                )}
              </div>
            );
          })}
        </div>

        {/* totals */}
        <div
          className="mt-5 px-4 py-3"
          style={{ border: `2px dashed ${INK}`, background: PAPER }}
        >
          {[
            { label: "Viz Value:", val: value.toLocaleString(), strong: true, icon: "viz" as const },
            { label: "Gem Tax:", val: gemTax.toLocaleString(), icon: "gem" as const },
            { label: "Gold Tax:", val: goldTax.toLocaleString(), icon: "gold" as const },
          ].map((row, i) => (
            <div
              key={row.label}
              className="flex items-center justify-between"
              style={{
                fontFamily: FONT_HEAVY,
                fontSize: 13,
                color: INK,
                marginTop: i ? 8 : 0,
              }}
            >
              <span
                style={{
                  opacity: row.strong ? 1 : 0.65,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <GameIcon name={row.icon} size={14} />
                {row.label}
              </span>
              <span style={{ fontFamily: FONT_HEAVY }}>{row.val}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const percentText = hasTrade && maxSpan ? ((diff / maxSpan) * 100).toFixed(1) : "0.0";

  return (
    <div
      className="max-w-6xl mx-auto px-4 py-14 mt-12"
      style={{ color: INK, fontFamily: "Arial, sans-serif" }}
    >
      <PaperGrain />

      <div className="text-center mb-6 mt-12">
        <h1
          className="leading-none"
          style={{
            fontFamily: FONT_HEAVY,
            fontSize: "clamp(2rem, 6vw, 3.4rem)",
            margin: 0,
            transform: "rotate(-2deg)",
          }}
        >
          AoTR Trade{" "}
          <span
            style={{
              display: "inline-block",
              fontFamily: FONT_DISPLAY,
              color: PAPER,
              background: RED,
              padding: "0 0.09em",
              transform: "rotate(3deg) skew(-6deg)",
              boxShadow: `4px 4px 0 ${GOLD}`,
            }}
          >
            Calculator
          </span>
        </h1>

        <p
          className="mt-4 text-sm sm:text-base"
          style={{ fontWeight: 700, color: INK, opacity: 0.75 }}
        >
          Build a trade on both sides and instantly see value + tax difference.
        </p>
      </div>

      <div className="mb-6">
        <StatusPill />
      </div>

      {/* Main board */}
      <div
        className="overflow-hidden"
        style={{
          background: PAPER_WARM,
          border: `3px solid ${INK}`,
          boxShadow: `7px 7px 0 ${INK}`,
          transform: "rotate(0.3deg)",
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div
            className="p-4 sm:p-5"
            style={{ borderBottom: `2px dashed ${INK}` }}
          >
            <Side side="sent" />
          </div>
          <div
            className="p-4 sm:p-5"
            style={{ borderBottom: `2px dashed ${INK}` }}
          >
            <Side side="received" />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="p-5 sm:p-6" style={{ background: PAPER }}>
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <div className="flex items-center gap-3">
              <span
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 14,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                <GameIcon name="viz" size={14} />
                Viz Difference:
              </span>
              <span
                style={{
                  fontFamily: FONT_HEAVY,
                  fontSize: 13,
                  padding: "4px 12px",
                  border: `2px solid ${INK}`,
                  boxShadow: `2px 2px 0 ${INK}`,
                  background:
                    diff === 0 ? "#2ecc71" : diff > 0 ? "#b8f0cb" : "#f5c1bd",
                  color: diff === 0 ? INK : RED,
                }}
              >
                {diff.toLocaleString()} ({percentText}%)
              </span>
            </div>

            <button
              onClick={resetAll}
              onMouseOver={(e) => paperLift(e, true)}
              onMouseOut={(e) => paperLift(e, false)}
              className="inline-flex items-center gap-2 px-4 py-2"
              style={cutoutButton({ background: RED, color: "#fff" })}
            >
              <X size={15} strokeWidth={3} />
              Reset
            </button>
          </div>

          <div
            className="relative h-3 overflow-hidden"
            style={{ border: `2px solid ${INK}`, background: "#fff", transform: "skew(-8deg)" }}
          >
            <div
              className="absolute top-0 left-0 h-full"
              style={{
                width: `${pct}%`,
                background: diff >= 0 ? "#2ecc71" : RED,
              }}
            />
          </div>
        </div>
      </div>

      <ItemModal
        isOpen={showSentModal}
        onClose={() => setShowSentModal(false)}
        onSelect={(item) => addItem(item, "sent")}
        title="Select item to send"
      />
      <ItemModal
        isOpen={showReceivedModal}
        onClose={() => setShowReceivedModal(false)}
        onSelect={(item) => addItem(item, "received")}
        title="Select item to receive"
      />
    </div>
  );
};
