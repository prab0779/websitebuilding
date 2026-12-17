import React, { useEffect, useMemo, useState } from "react";
import { useStockRotation } from "../hooks/useStockRotation";
import { useItemsContext } from "../contexts/ItemsContext";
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
} from "../Shared/cutout";

export const StockRestocker: React.FC = () => {
  const { rotation, isExpired } = useStockRotation();
  const { items } = useItemsContext();
  const [timeLeft, setTimeLeft] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const RESET_HOURS = [0, 6, 12, 18];

  const getDisplayItem = (id: string | null) => {
    if (!id) return null;
    return items.find((i) => String(i.id) === String(id)) || null;
  };

  const activeItems = useMemo(
    () => [
      getDisplayItem(rotation.slot1_id),
      getDisplayItem(rotation.slot2_id),
      getDisplayItem(rotation.slot3_id),
      getDisplayItem(rotation.slot4_id),
    ],
    [rotation, items]
  );

  const getLondonParts = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(new Date());

    const get = (type: string) =>
      Number(parts.find((p) => p.type === type)?.value ?? 0);

    return {
      hour: get("hour"),
      minute: get("minute"),
      second: get("second"),
    };
  };

  const updateCountdown = () => {
    const uk = getLondonParts();
    const nowSeconds = uk.hour * 3600 + uk.minute * 60 + uk.second;

    const nextHour = RESET_HOURS.find((h) => h > uk.hour);
    const secondsUntilNext =
      nextHour !== undefined
        ? nextHour * 3600 - nowSeconds
        : 24 * 3600 - nowSeconds;

    setTimeLeft(Math.max(0, secondsUntilNext));
    setNow(Date.now());
  };

  useEffect(() => {
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  // Per-slot expiry: slot is expired if global isExpired OR rotation id is null
  const slotExpired = (item: ReturnType<typeof getDisplayItem>) => {
    if (isExpired) return true;
    // If expires_at is set, check per remaining time from now
    if (rotation.expires_at) {
      return new Date(rotation.expires_at).getTime() <= now;
    }
    return !item;
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  const renderSlot = (item: ReturnType<typeof getDisplayItem>, _index: number) => {
    const expired = slotExpired(item);

    if (!expired && item) {
      return (
        <>
          {typeof item.emoji === "string" &&
          (item.emoji.startsWith("/") ||
            item.emoji.startsWith("./") ||
            item.emoji.startsWith("http")) ? (
            <img
              src={getItemImageUrl(item.emoji)}
              alt={item.name}
              className="w-16 h-16 object-contain mb-4"
            />
          ) : (
            <span className="text-5xl mb-4">{item.emoji}</span>
          )}

          <div
            className="text-center mb-4 leading-tight px-1"
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 15,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              color: INK,
            }}
          >
            {item.name}
          </div>

          <div
            className="text-center w-full py-2"
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 12,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              background: "#2ecc71",
              color: INK,
              border: `2px solid ${INK}`,
              boxShadow: `2px 2px 0 ${INK}`,
              transform: "rotate(-1deg)",
            }}
          >
            In Stock
          </div>
        </>
      );
    }

    return (
      <>
        <img
          src={`${import.meta.env.BASE_URL}missing.png`}
          alt="Waiting for restock"
          className="w-16 h-16 object-contain mb-4 opacity-50"
        />
        <div
          className="text-center mb-4 leading-snug"
          style={{ fontFamily: FONT_HEAVY, fontSize: 12, color: INK, opacity: 0.45 }}
        >
          Waiting to be<br />updated...
        </div>
        <div
          className="text-center w-full py-2"
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 11,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            background: PAPER,
            color: INK,
            opacity: 0.6,
            border: `2px dashed ${INK}`,
          }}
        >
          Check back soon
        </div>
      </>
    );
  };

  return (
    <section className="relative z-10">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 13,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: RED,
          }}
        >
          Next restock in:
        </span>

        <div className="flex items-center gap-1.5">
          {[hours, minutes, seconds].map((v, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <span style={{ fontFamily: FONT_HEAVY, fontSize: 18, color: INK }}>:</span>
              )}
              <span
                style={{
                  display: "inline-flex",
                  justifyContent: "center",
                  minWidth: 44,
                  padding: "3px 6px",
                  fontFamily: FONT_HEAVY,
                  fontSize: 18,
                  color: INK,
                  background: i === 0 ? GOLD : PAPER_WARM,
                  border: `2px solid ${INK}`,
                  boxShadow: `2px 2px 0 ${INK}`,
                  transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
                }}
              >
                {pad(v)}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {activeItems.map((item, i) => {
          const tilt = item ? tiltFor(String(item.id)) * 1.2 : (i % 2 ? 1 : -1);

          return (
            <div
              key={i}
              className="relative p-5 flex flex-col items-center justify-between"
              style={{
                background: item ? "#fff" : PAPER,
                border: `2px solid ${INK}`,
                boxShadow: `4px 4px 0 ${INK}`,
                transform: `rotate(${tilt}deg)`,
              }}
            >
              {renderSlot(item, i)}
            </div>
          );
        })}
      </div>
    </section>
  );
};
