import React, { useState, useMemo, useRef, useEffect } from "react";
import { X, Search, Plus, Minus, ChevronDown } from "lucide-react";
import { CreateTradeAdData, TradeAdItem } from "../types/TradeAd";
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
} from "../Shared/cutout";

interface ItemOption {
  name: string;
  emoji: string;
  category?: string;
  value?: number;
}

interface Props {
  items: ItemOption[];
  tags: string[];
  onClose: () => void;
  onSubmit: (data: CreateTradeAdData) => Promise<{ error: string | null }>;
  authorName: string;
  authorAvatar: string | null;
}

interface ItemPickerProps {
  items: ItemOption[];
  selected: TradeAdItem[];
  onAdd: (item: ItemOption) => void;
  onRemove: (name: string) => void;
  onQtyChange: (name: string, delta: number) => void;
  placeholder: string;
}

const FOCUS_BLUE = "#1266de";

const isImagePath = (s: string) => s.startsWith("/") || s.startsWith("./") || s.startsWith("http");

function ItemEmoji({ emoji, name, size = "md" }: { emoji: string; name: string; size?: "sm" | "md" | "lg" }) {
  const sizeMap = { sm: "w-5 h-5", md: "w-7 h-7", lg: "w-9 h-9" };
  if (isImagePath(emoji))
    return <img src={getItemImageUrl(emoji)} alt={name} className={`${sizeMap[size]} object-contain rounded`} />;
  return <span className={size === "lg" ? "text-xl" : size === "md" ? "text-base" : "text-sm"}>{emoji || "?"}</span>;
}

function ItemPicker({ items, selected, onAdd, onRemove, onQtyChange, placeholder }: ItemPickerProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedNames = useMemo(() => new Set(selected.map(s => s.itemName)), [selected]);

  const filtered = useMemo(() => {
    if (!query.trim()) return items.slice(0, 60);
    const q = query.toLowerCase();
    return items.filter(i => i.name.toLowerCase().includes(q)).slice(0, 60);
  }, [items, query]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div className="space-y-2">
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map(item => (
            <div
              key={item.itemName}
              className="flex items-center gap-1.5 px-2 py-1.5"
              style={{
                background: PAPER,
                border: `2px solid ${INK}`,
                boxShadow: `2px 2px 0 ${INK}`,
                transform: `rotate(${(item.itemName.length % 3 - 1) * 0.8}deg)`,
              }}
            >
              <ItemEmoji emoji={item.emoji} name={item.itemName} size="sm" />
              <span style={{ color: INK, fontFamily: FONT_HEAVY, fontSize: 11, maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.itemName}
              </span>

              <div className="flex items-center gap-0.5 ml-1">
                <button
                  onClick={() => onQtyChange(item.itemName, -1)}
                  className="w-4 h-4 flex items-center justify-center"
                  style={{ background: PAPER_WARM, border: `1px solid ${INK}`, color: INK, cursor: "pointer" }}
                >
                  <Minus className="w-2.5 h-2.5" strokeWidth={3} />
                </button>
                <span style={{ color: INK, fontFamily: FONT_HEAVY, fontSize: 11, width: 16, textAlign: "center" }}>
                  {item.quantity}
                </span>
                <button
                  onClick={() => onQtyChange(item.itemName, 1)}
                  className="w-4 h-4 flex items-center justify-center"
                  style={{ background: GOLD, border: `1px solid ${INK}`, color: INK, cursor: "pointer" }}
                >
                  <Plus className="w-2.5 h-2.5" strokeWidth={3} />
                </button>
              </div>

              <button
                onClick={() => onRemove(item.itemName)}
                className="ml-1"
                style={{ color: RED, cursor: "pointer" }}
              >
                <X className="w-3 h-3" strokeWidth={3} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={handleOpen}
          className="w-full flex items-center justify-between px-3 py-2.5 text-left"
          style={{
            background: "#fff",
            border: `2px solid ${INK}`,
            boxShadow: `3px 3px 0 ${INK}`,
            cursor: "pointer",
          }}
        >
          <span style={{ color: INK, opacity: 0.6, fontFamily: FONT_HEAVY, fontSize: 12 }}>{placeholder}</span>
          <ChevronDown
            className={`transition-transform ${open ? "rotate-180" : ""}`}
            size={16}
            strokeWidth={3}
            style={{ color: INK }}
          />
        </button>

        {open && (
          <div
            className="absolute z-50 top-full mt-1 w-full overflow-hidden"
            style={{
              background: PAPER_WARM,
              border: `2px solid ${INK}`,
              boxShadow: `5px 5px 0 ${INK}`,
            }}
          >
            <div className="p-2 flex items-center gap-2" style={{ borderBottom: `2px solid ${INK}`, background: PAPER }}>
              <Search className="w-4 h-4 flex-shrink-0" style={{ color: INK }} strokeWidth={3} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search items..."
                className="flex-1 bg-transparent outline-none"
                style={{ color: INK, fontFamily: FONT_HEAVY, fontSize: 12 }}
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  style={{ color: RED, cursor: "pointer" }}
                >
                  <X className="w-3.5 h-3.5" strokeWidth={3} />
                </button>
              )}
            </div>

            <div className="max-h-52 overflow-y-auto">
              {filtered.length === 0 ? (
                <p
                  className="text-sm text-center py-4"
                  style={{ fontFamily: FONT_DISPLAY, fontSize: 12, textTransform: "uppercase", color: INK, opacity: 0.6 }}
                >
                  No items found
                </p>
              ) : (
                filtered.map(item => {
                  const alreadySelected = selectedNames.has(item.name);
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        onAdd(item);
                        setQuery("");
                        setOpen(false);
                      }}
                      disabled={alreadySelected}
                      className="w-full flex items-center gap-3 px-3 py-2 text-left"
                      style={{
                        borderBottom: `1px solid rgba(16,15,18,0.15)`,
                        cursor: alreadySelected ? "not-allowed" : "pointer",
                        opacity: alreadySelected ? 0.45 : 1,
                        background: "transparent",
                      }}
                      onMouseOver={(e) => {
                        if (!alreadySelected) e.currentTarget.style.background = GOLD;
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <ItemEmoji emoji={item.emoji} name={item.name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-sm truncate"
                          style={{ fontFamily: FONT_DISPLAY, fontSize: 13, textTransform: "uppercase", margin: 0, color: INK }}
                        >
                          {item.name}
                        </p>
                        {item.category && (
                          <p style={{ fontSize: 10, fontWeight: 700, color: INK, opacity: 0.55, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {item.category}
                          </p>
                        )}
                      </div>
                      {item.value != null && item.value > 0 && (
                        <span
                          className="flex-shrink-0"
                          style={{ fontFamily: FONT_HEAVY, fontSize: 11, color: INK, opacity: 0.7 }}
                        >
                          {item.value.toLocaleString()}
                        </span>
                      )}
                      {alreadySelected && (
                        <span
                          className="flex-shrink-0"
                          style={{ fontFamily: FONT_DISPLAY, fontSize: 10, textTransform: "uppercase", color: RED }}
                        >
                          Added
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {filtered.length === 60 && !query && (
              <p
                className="text-center py-2"
                style={{
                  borderTop: `2px dashed ${INK}`,
                  fontFamily: FONT_DISPLAY,
                  fontSize: 10,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: INK,
                  opacity: 0.55,
                }}
              >
                Type to search all items
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export const CreateTradeAdModal: React.FC<Props> = ({
  items,
  onClose,
  onSubmit,
  authorName,
  authorAvatar,
}) => {
  const [offering, setOffering] = useState<TradeAdItem[]>([]);
  const [wanted, setWanted] = useState<TradeAdItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = (list: TradeAdItem[], set: React.Dispatch<React.SetStateAction<TradeAdItem[]>>, item: ItemOption) => {
    if (list.some(i => i.itemName === item.name)) return;
    set(prev => [...prev, { itemId: item.name, itemName: item.name, emoji: item.emoji, quantity: 1 }]);
  };

  const removeItem = (set: React.Dispatch<React.SetStateAction<TradeAdItem[]>>, name: string) => {
    set(prev => prev.filter(i => i.itemName !== name));
  };

  const changeQty = (set: React.Dispatch<React.SetStateAction<TradeAdItem[]>>, name: string, delta: number) => {
    set(prev => prev.map(i =>
      i.itemName === name
        ? { ...i, quantity: Math.max(1, Math.min(99, i.quantity + delta)) }
        : i
    ));
  };

  const submit = async () => {
    // Require at least one item in BOTH offering and wanted
    if (offering.length === 0) {
      setError("You must add at least one item you're offering.");
      return;
    }

    if (wanted.length === 0) {
      setError("You must add at least one item you're looking for.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await onSubmit({
      itemsOffering: offering,
      itemsWanted: wanted,
      tags: [],
      authorName,
      authorAvatar,
      contactInfo: "",
    });

    if (res.error) {
      setError(res.error);
      setLoading(false);
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ background: "rgba(16,15,18,0.7)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-xl overflow-hidden"
        style={{
          background: PAPER_WARM,
          border: `3px solid ${INK}`,
          boxShadow: `9px 9px 0 ${RED}`,
          transform: "rotate(-0.8deg)",
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: `3px solid ${INK}`, background: INK }}
        >
          <h2
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 22,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              margin: 0,
              color: PAPER_WARM,
              transform: "skew(-6deg)",
            }}
          >
            Create Trade Ad
          </h2>
          <button
            onClick={onClose}
            style={cutoutButton({ padding: 6, minWidth: 38, background: RED })}
          >
            <X className="w-4 h-4" strokeWidth={3} />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">

          <div
            className="flex items-center gap-2.5 px-3 py-2.5"
            style={{ border: `2px dashed ${INK}`, background: PAPER }}
          >
            {authorAvatar && (
              <img
                src={authorAvatar}
                alt={authorName}
                className="w-8 h-8 rounded-full object-cover"
                style={{ border: `2px solid ${INK}` }}
              />
            )}
            <div>
              <p style={{ fontFamily: FONT_DISPLAY, fontSize: 14, textTransform: "uppercase", margin: 0, color: INK }}>
                {authorName}
              </p>
              <p style={{ fontSize: 11, fontWeight: 700, color: INK, opacity: 0.55, margin: 0 }}>Posting as</p>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                style={{
                  width: 10,
                  height: 10,
                  background: GOLD,
                  border: `2px solid ${INK}`,
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 13,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: INK,
                }}
              >
                Offering <span style={{ color: RED }}>*</span>
              </span>
              {offering.length > 0 && (
                <span className="ml-auto" style={{ fontSize: 11, fontWeight: 700, color: INK, opacity: 0.55 }}>
                  {offering.length} item{offering.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <ItemPicker
              items={items}
              selected={offering}
              onAdd={item => addItem(offering, setOffering, item)}
              onRemove={name => removeItem(setOffering, name)}
              onQtyChange={(name, delta) => changeQty(setOffering, name, delta)}
              placeholder="Add items you're offering..."
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1" style={{ borderTop: `2px dashed ${INK}` }} />
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 11,
                letterSpacing: "0.2em",
                color: INK,
                opacity: 0.6,
              }}
            >
              FOR
            </div>
            <div className="flex-1" style={{ borderTop: `2px dashed ${INK}` }} />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                style={{
                  width: 10,
                  height: 10,
                  background: FOCUS_BLUE,
                  border: `2px solid ${INK}`,
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 13,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: INK,
                }}
              >
                Looking For <span style={{ color: RED }}>*</span>
              </span>
              {wanted.length > 0 && (
                <span className="ml-auto" style={{ fontSize: 11, fontWeight: 700, color: INK, opacity: 0.55 }}>
                  {wanted.length} item{wanted.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <ItemPicker
              items={items}
              selected={wanted}
              onAdd={item => addItem(wanted, setWanted, item)}
              onRemove={name => removeItem(setWanted, name)}
              onQtyChange={(name, delta) => changeQty(setWanted, name, delta)}
              placeholder="Add items you want..."
            />
          </div>

          {error && (
            <div
              className="px-4 py-3"
              style={{
                border: `2px solid ${INK}`,
                background: RED,
                boxShadow: `3px 3px 0 ${INK}`,
              }}
            >
              <p style={{ fontFamily: FONT_HEAVY, fontSize: 12, color: "#fff", margin: 0 }}>{error}</p>
            </div>
          )}
        </div>

        <div
          className="flex justify-end gap-2 px-6 py-4"
          style={{ borderTop: `3px solid ${INK}`, background: PAPER }}
        >
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm"
            style={cutoutButton({ background: PAPER_WARM, color: INK, fontSize: 12 })}
          >
            Cancel
          </button>
          <button
            onClick={submit}
            onMouseOver={(e) => paperLift(e, !loading && offering.length > 0 && wanted.length > 0)}
            onMouseOut={(e) => paperLift(e, false)}
            disabled={loading || offering.length === 0 || wanted.length === 0}
            className="px-5 py-2 text-sm"
            style={cutoutButton({
              background: GOLD,
              color: INK,
              fontSize: 12,
              opacity: loading || offering.length === 0 || wanted.length === 0 ? 0.5 : 1,
              cursor: loading || offering.length === 0 || wanted.length === 0 ? "not-allowed" : "pointer",
            })}
          >
            {loading ? "Posting..." : "Post Ad"}
          </button>
        </div>

      </div>
    </div>
  ); 
};
