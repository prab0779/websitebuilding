import React from "react";
import { Link } from "react-router-dom";
import { FAQSection } from "./FAQSection";
import { VideoSlider } from "./VideoSlider";
import { StockRestocker } from "../components/StockRestocker";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";
import { SiRoblox } from "react-icons/si";
import { LineChart, Sparkles, Calculator, Shield } from "lucide-react";
import {
  INK,
  PAPER,
  PAPER_WARM,
  RED,
  GOLD,
  FONT_DISPLAY,
  FONT_HEAVY,
  halftone,
  cutoutButton,
  paperLift,
  WashiTape,
  PaperGrain,
  tiltFor,
} from "../Shared/cutout";
import type { Item } from "../types/Item";

interface HomeProps {
  items?: Item[];
}

const DockItems = [
  {
    icon: <SiRoblox size={22} />,
    label: "Roblox",
    onClick: () =>
      window.open(
        "https://www.roblox.com/games/13379208636/Attack-on-Titan-Revolution",
        "_blank"
      ),
  },
  {
    icon: <FaXTwitter size={22} />,
    label: "X",
    onClick: () => window.open("https://x.com/", "_blank"),
  },
  {
    icon: <FaDiscord size={22} />,
    label: "Discord",
    onClick: () => window.open("https://discord.gg/tradingcorps", "_blank"),
  },
];

const SectionHeading: React.FC<{ text: string; tilt?: number }> = ({ text, tilt = -1.5 }) => (
  <h2
    className="inline-block"
    style={{
      fontFamily: FONT_DISPLAY,
      fontWeight: 400,
      fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
      lineHeight: 1,
      textTransform: "uppercase",
      letterSpacing: "0.02em",
      background: INK,
      color: PAPER_WARM,
      padding: "4px 16px",
      transform: `rotate(${tilt}deg) skew(-6deg)`,
      boxShadow: `4px 4px 0 ${RED}`,
      margin: 0,
    }}
  >
    {text}
  </h2>
);

export const Home: React.FC<HomeProps> = () => {
  return (
    <div
      className="relative"
      style={{ background: PAPER, color: INK, fontFamily: "Arial, sans-serif" }}
    >
      <PaperGrain />

      <div className="relative z-10">
        {/* HERO SECTION */}
        <section className="relative isolate overflow-hidden w-full pt-40 pb-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ color: INK, opacity: 0.08, ...halftone }}
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="text-center lg:text-left space-y-5">
              <span
                className="inline-block"
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 13,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: RED,
                  border: `2px dashed ${INK}`,
                  padding: "3px 12px",
                  transform: "rotate(-2deg)",
                  background: PAPER_WARM,
                }}
              >
                AOT:R Trading Hub
              </span>

              <h1
                className="leading-none"
                style={{
                  fontFamily: FONT_HEAVY,
                  fontSize: "clamp(2.6rem, 7vw, 4.6rem)",
                  margin: 0,
                  transform: "rotate(-2deg)",
                }}
              >
                AOT:R{" "}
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
                  Values
                </span>
              </h1>

              <p
                className="max-w-xl mx-auto lg:mx-0"
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  lineHeight: 1.55,
                  color: INK,
                  opacity: 0.75,
                }}
              >
                The ultimate hub for Attack on Titan Revolution trading. Discover
                values, analyze trades, and browse verified trade ads — all in one
                place.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-2 justify-center lg:justify-start">
                <Link
                  to="/trade-ads"
                  onMouseOver={(e) => paperLift(e, true)}
                  onMouseOut={(e) => paperLift(e, false)}
                  style={cutoutButton({ background: RED, color: "#fff", fontSize: 13 })}
                >
                  Start Trading
                </Link>

                <Link
                  to="/value-list"
                  onMouseOver={(e) => paperLift(e, true)}
                  onMouseOut={(e) => paperLift(e, false)}
                  style={cutoutButton({ background: GOLD, color: INK, fontSize: 13 })}
                >
                  View Values
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end lg:-ml-10 px-2 sm:px-0">
              <div
                style={{
                  background: PAPER_WARM,
                  border: `3px solid ${INK}`,
                  boxShadow: `7px 7px 0 ${INK}`,
                  transform: "rotate(1.2deg)",
                  padding: 12,
                  position: "relative",
                }}
              >
                <WashiTape rotate={-5} color={GOLD} left={20} />
                <img
                  src={`${import.meta.env.BASE_URL}ZORO_AOT_TRADING.png`}
                  alt="AOT:R Trading"
                  style={{
                    width: "100%",
                    maxWidth: 460,
                    display: "block",
                    border: `2px solid ${INK}`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Community links as paper tags */}
          <div className="relative z-10 w-full flex justify-center mt-12">
            <div className="flex items-center gap-4">
              {DockItems.map((d, i) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={d.onClick}
                  onMouseOver={(e) => paperLift(e, true)}
                  onMouseOut={(e) => paperLift(e, false)}
                  aria-label={d.label}
                  style={cutoutButton({
                    width: 52,
                    height: 52,
                    padding: 0,
                    background: i === 2 ? RED : PAPER_WARM,
                    color: i === 2 ? "#fff" : INK,
                    transform: `rotate(${(i - 1) * 2}deg) skew(-5deg)`,
                  })}
                >
                  {d.icon}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div
            className="w-full mb-10 md:mb-14"
            style={{ borderTop: `2px dashed ${INK}`, opacity: 0.5 }}
          />
        </div>

        {/* POPULAR HIGHLIGHTS */}
        <section className="relative max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6">
            <div>
              <SectionHeading text="Popular Highlights" />
              <p
                className="text-sm md:text-base mt-3"
                style={{ fontWeight: 700, color: INK, opacity: 0.7 }}
              >
                AOT:R clips, updates and moments from the community.
              </p>
            </div>
          </div>

          <div className="relative">
            <div
              style={{
                background: PAPER_WARM,
                border: `3px solid ${INK}`,
                boxShadow: `6px 6px 0 ${RED}`,
                padding: 14,
                transform: "rotate(-0.3deg)",
                position: "relative",
              }}
            >
              <WashiTape rotate={4} color={GOLD} />
              <VideoSlider />
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div
            className="w-full mb-10 md:mb-14"
            style={{ borderTop: `2px dashed ${INK}`, opacity: 0.5 }}
          />
        </div>

        {/* STOCK RESTOCKER */}
        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div>
              <SectionHeading text="Stock Restocker" tilt={1.2} />
              <p
                className="text-sm md:text-base mt-3"
                style={{ fontWeight: 700, color: INK, opacity: 0.7 }}
              >
                Track limited-time stocks and cosmetics so you never miss out.
              </p>
            </div>

            <span
              className="inline-flex items-center gap-2 px-3 py-1.5"
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                border: `2px solid ${INK}`,
                background: GOLD,
                color: INK,
                transform: "rotate(2deg)",
                boxShadow: `2px 2px 0 ${INK}`,
              }}
            >
              <Sparkles className="w-4 h-4" strokeWidth={2.5} />
              Live restocks for active traders
            </span>
          </div>

          <div
            style={{
              background: PAPER_WARM,
              border: `3px solid ${INK}`,
              boxShadow: `6px 6px 0 ${INK}`,
              padding: 16,
              transform: "rotate(0.3deg)",
              position: "relative",
            }}
          >
            <WashiTape rotate={-3} color={GOLD} />
            <StockRestocker />
          </div>
        </section>

        {/* FEATURE CARDS */}
        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-12">
          <SectionHeading text="AOT:R Values Features" />

          <p
            className="mt-4 mb-8 text-sm md:text-base max-w-xl"
            style={{ fontWeight: 700, color: INK, opacity: 0.7 }}
          >
            Everything you need for successful Attack on Titan Revolution trading —
            from accurate values to smarter tools and safer deals.
          </p>

          <div className="grid sm:grid-cols-2 gap-5 md:gap-6">
            {[
              {
                to: "/value-list",
                icon: LineChart,
                label: "Values",
                title: "Real-Time Values",
                desc: "Manually curated values based on active trades, demand and market trends.",
                cta: "Open value list",
              },
              {
                to: "/trade-ads",
                icon: Sparkles,
                label: "Trading",
                title: "Trade Ads",
                desc: "Post your offers and find traders looking for the exact items you have.",
                cta: "Browse trade ads",
              },
              {
                to: "/calculator",
                icon: Calculator,
                label: "Tools",
                title: "Smart Trade Calculator",
                desc: "Compare offers, calculate total value on both sides and avoid one-sided trades.",
                cta: "Use calculator",
              },
              {
                to: "/value-changes",
                icon: Shield,
                label: "Safety",
                title: "Value Changes",
                desc: "Check value changes logs and stay updated before you trade.",
                cta: "View changes",
              },
            ].map((card, i) => {
              const Icon = card.icon;
              const tilt = tiltFor(card.title);

              return (
                <Link
                  key={i}
                  to={card.to}
                  className="group block relative"
                  style={{
                    background: "#fff",
                    border: `3px solid ${INK}`,
                    boxShadow: `6px 6px 0 ${INK}`,
                    padding: "22px 22px 20px",
                    transform: `rotate(${tilt}deg)`,
                    transition: "transform 200ms ease-out, box-shadow 200ms ease-out",
                  }}
                  onMouseOver={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.transform = "rotate(0deg) translateY(-4px)";
                    el.style.boxShadow = `8px 8px 0 ${RED}`;
                  }}
                  onMouseOut={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.transform = `rotate(${tilt}deg)`;
                    el.style.boxShadow = `6px 6px 0 ${INK}`;
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      style={{
                        width: 44,
                        height: 44,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: PAPER,
                        border: `2px solid ${INK}`,
                        boxShadow: `2px 2px 0 ${INK}`,
                        transform: "rotate(-3deg)",
                      }}
                    >
                      <Icon size={22} strokeWidth={2.5} />
                    </span>

                    <span
                      style={{
                        fontFamily: FONT_DISPLAY,
                        fontSize: 10,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: RED,
                      }}
                    >
                      {card.label}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontWeight: 400,
                      fontSize: 22,
                      lineHeight: 1.05,
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                      marginBottom: 6,
                    }}
                  >
                    {card.title}
                  </h3>

                  <p
                    className="mb-4"
                    style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.5, color: INK, opacity: 0.72 }}
                  >
                    {card.desc}
                  </p>

                  <span
                    className="inline-block"
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 12,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      borderBottom: `3px solid ${RED}`,
                      paddingBottom: 1,
                    }}
                  >
                    {card.cta} →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-16">
          <FAQSection />
        </section>
      </div>
    </div>
  );
};
