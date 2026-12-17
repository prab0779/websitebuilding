import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { INK, PAPER, RED, GOLD, FONT_DISPLAY, tiltFor } from "../Shared/cutout";

interface FAQItem {
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [ { question: "What is Aotr Values?", answer: "Aotr Values is the ultimate resource for Attack on Titan Revolution item values, featuring a comprehensive trade calculator, real-time market data, and an extensive item database to help players make informed trading decisions. Aotr Values is a fan-made resource and is not affiliated with, sponsored by, or endorsed by Attack on Titan, its creators, or the Roblox game Attack on Titan Revolution.", }, { question: "How accurate are the values?", answer: "Our item values are updated regularly based on market trends, community feedback, and trading data to ensure the most accurate and current pricing information for Attack on Titan Revolution items.", }, { question: "How are values determined?", answer: "Values are for guidance purposes only and are not official. They change daily and are based on three key factors: Rarity, Demand, and Player Needs. This means an item's value can shift depending on how hard it is to obtain, how many players want it, and what it's worth to the person you're trading with. Trading is about negotiation and finding a deal both sides agree on. We also advise against relying on unofficial value lists made by players, as they often misrepresent true market value.", }, { question: "How often are values updated?", answer: "We update our AOTR trading values daily to reflect current market conditions. Major value changes are tracked and displayed in our value changes section for transparency and market analysis.", }, { question: "What items are included in the AOTR value list?", answer: "Our comprehensive AOTR item database includes over 200+ items from Attack on Titan Revolution, covering weapons, accessories, clothing, consumables, and rare collectibles.", }, { question: "How does the AOTR trade calculator work?", answer: "Our AOTR trade calculator allows you to add items you're sending and receiving, automatically calculating total values, tax costs, and net profit/loss.", }, { question: "What do the demand ratings mean in AOTR?", answer: "Demand ratings (1–10) indicate how much players want specific items. Higher demand means items are more sought after.", }, { question: 'What does "Rate of Change" mean?', answer: "Rate of Change indicates whether an item's value is trending upward, downward, stable, or overpriced.", }, { question: "How do taxes work?", answer: "Some items require gem or gold taxes when trading. Our calculator automatically computes these costs.", }, { question: "Can I suggest updates?", answer: "Yes! Join our Discord to suggest value changes or report inaccurate information.", }, ];

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="py-14">
      <div className="text-center mb-10">
        <span
          className="inline-block"
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 12,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: RED,
            border: `2px dashed ${INK}`,
            padding: "3px 12px",
            transform: "rotate(-2deg)",
            background: PAPER,
          }}
        >
          FAQs
        </span>

        <h2
          className="mt-4"
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 400,
            fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
            lineHeight: 1,
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            margin: 0,
          }}
        >
          We’ve Got the Answers
        </h2>

        <p
          className="mt-4 max-w-xl mx-auto text-sm"
          style={{ fontWeight: 700, color: INK, opacity: 0.7 }}
        >
          A list of commonly asked questions from our community.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        {faqItems.map((item, index) => {
          const tilt = tiltFor(item.question) * 1.4;
          const open = openIndex === index;

          return (
            <div
              key={index}
              style={{
                background: "#fff",
                border: `2px solid ${INK}`,
                boxShadow: `4px 4px 0 ${INK}`,
                transform: `rotate(${open ? 0 : tilt}deg)`,
                transition: "transform 200ms ease-out, box-shadow 200ms ease-out",
              }}
            >
              <button
                onClick={() => setOpenIndex(open ? null : index)}
                className="w-full px-5 py-4 flex items-center justify-between text-left gap-4"
              >
                <span
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: 15,
                    letterSpacing: "0.03em",
                    textTransform: "uppercase",
                    color: INK,
                  }}
                >
                  {item.question}
                </span>

                <span
                  style={{
                    width: 26,
                    height: 26,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    border: `2px solid ${INK}`,
                    background: open ? RED : GOLD,
                    color: open ? "#fff" : INK,
                    transform: open ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 200ms ease-out, background 200ms ease-out",
                  }}
                >
                  <ChevronDown size={15} strokeWidth={3} />
                </span>
              </button>

              {open && (
                <div className="px-5 pb-4">
                  <div
                    style={{
                      borderTop: `2px dashed ${INK}`,
                      paddingTop: 12,
                      fontSize: 13,
                      fontWeight: 700,
                      lineHeight: 1.6,
                      color: INK,
                      opacity: 0.78,
                    }}
                  >
                    {item.answer}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
