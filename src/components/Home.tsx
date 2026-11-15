import React, { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Item } from "../types/Item";
import { FAQSection } from "./FAQSection";
import { VideoSlider } from "./VideoSlider";
import { StockRestocker } from "../components/StockRestocker";
import Carousel from "../Shared/Carousel";
import ShapeGrid from "../Shared/ShapeGrid";
import SplitText from "../Shared/SplitText";
import BlurText from "../Shared/BlurText";
import ShinyText from "../Shared/ShinyText";
import StarBorder from "../Shared/StarBorder";
import BorderGlow from "../Shared/BorderGlow";
import ScrollReveal from "../Shared/ScrollReveal";
import Dock from "../Shared/Dock";
import GradientText from "../Shared/GradientText";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";
import { SiRoblox } from "react-icons/si";
import { LineChart, Sparkles, Calculator, Shield } from "lucide-react";

interface HomeProps {
  items: Item[];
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

export const Home: React.FC<HomeProps> = ({ items }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [stage, setStage] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 100);
    const t2 = setTimeout(() => setStage(2), 100);
    const t3 = setTimeout(() => setStage(3), 100);
    const t4 = setTimeout(() => setStage(4), 100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  const handleAnimationComplete = () => {
    console.log("Animation completed!");
  };

  const homeVars = {
    "--gold-soft": "#885214",
    "--gold-bright": "#ffe89b",
    "--gold-border": "#885214",
    "--gold-dark": "#4b3a1d",
  } as React.CSSProperties;

  return (
    <div
      className="relative aotr-home"
      style={{
        ...homeVars,
        color: "#fff4d8",
        fontFamily: "'Rajdhani', sans-serif",
        
background: `
  radial-gradient(
    ellipse 48% 55% at 70% 38%,
    rgba(145, 36, 15, 0.42) 0%,
    rgba(85, 19, 8, 0.20) 45%,
    transparent 80%
  ),
  radial-gradient(
    ellipse 35% 40% at 30% 55%,
    rgba(95, 32, 12, 0.12),
    transparent 80%
  ),
  linear-gradient(
    180deg,
    #080403 0%,
    #130804 50%,
    #080403 100%
  )
`,

      }}
    >

      <div className="relative z-10">
        <section className="relative overflow-hidden w-full pt-[200px] md:pt-[500px] pb-[140px] md:pb-[200px]">
          <div className="absolute inset-0 left-1/2 -translate-x-1/2 w-screen min-h-screen z-0 opacity-40 pointer-events-none">
            <ShapeGrid
              speed={0.5}
              squareSize={40}
              direction="diagonal"
              borderColor="#2a1a0d"
              hoverFillColor="#3a2810"
              shape="square"
              hoverTrailAmount={0}
            />
          </div>

          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_30%_40%,rgba(255,232,155,0.1),transparent_60%)]" />
          

          <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="text-center lg:text-left space-y-4">
              <div>
                <ShinyText
                  text="AOT:R Trading Hub"
                  className="text-xs font-medium uppercase tracking-[0.25em] mb-2 flex flex-wrap justify-center text-center lg:justify-start lg:text-left"
                  speed={3}
                  delay={3}
                  pauseOnHover
                />

                {stage >= 1 && (
                  <SplitText
                    text="AOT:R Values"
                    tag="h1"
                    className="home-heading text-4xl md:text-6xl font-extrabold text-[var(--gold-bright)] leading-tight drop-shadow-lg"
                    delay={40}
                    duration={1}
                    ease="power3.out"
                    splitType="chars"
                    from={{ opacity: 0, y: 40 }}
                    to={{ opacity: 1, y: 0 }}
                  />
                )}

                <div className="h-0.5 w-20 bg-gradient-to-r from-[var(--gold-soft)] via-[var(--gold-bright)] to-transparent rounded-full mt-3 mx-auto lg:mx-0" />

                <div className="text-center lg:text-left space-y-4">
                  {stage >= 1 && (
                    <BlurText
                      text="The ultimate hub for Attack on Titan Revolution trading. Discover values, analyze trades, and browse verified trade ads — all in one place."
                      delay={200}
                      animateBy="words"
                      direction="top"
                      onAnimationComplete={handleAnimationComplete}
                      className="text-2xl mb-8 text-center lg:text-left"
                    />
                  )}
                </div>
              </div>

              {stage >= 2 && (
                <div className="flex flex-col sm:flex-row gap-4 mt-4 justify-center lg:justify-start">
                  <StarBorder
                    as={Link}
                    to="/trade-ads"
                    className="px-6 py-3 bg-[#1a0f06] font-medium rounded-xl border border-[#885214]/60 hover:border-[var(--gold-bright)] hover:bg-[#241407] transition hover:-translate-y-0.5 flex flex-wrap justify-center"
                    color="#ffe89b"
                    speed="2s"
                  >
                    <GradientText variant="silver">
                      Start Trading →
                    </GradientText>
                  </StarBorder>

                  <StarBorder
                    as={Link}
                    to="/value-list"
                    className="px-6 py-3 bg-[#1a0f06] font-medium rounded-xl border border-[#885214]/60 hover:border-[var(--gold-bright)] hover:bg-[#241407] transition hover:-translate-y-0.5 flex flex-wrap justify-center"
                    color="#ffe89b"
                    speed="4s"
                  >
                    <GradientText variant="gold">
                      View Values ★
                    </GradientText>
                  </StarBorder>
                </div>
              )}
            </div>

            {stage >= 3 && (
              <div className="flex justify-center lg:justify-end lg:-ml-10 px-2 sm:px-0">
                <Carousel />
              </div>
            )}
          </div>

          {stage >= 3 && (
            <div className="relative z-10 w-full flex justify-center mt-16 md:mt-24">
              <Dock items={DockItems} />
            </div>
          )}
        </section>

        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--gold-soft)] to-transparent opacity-25 mb-10 md:mb-14" />
        </div>

        <ScrollReveal>
          <section className="relative max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4">
              <div>
                <SplitText
                  text="Popular Highlights"
                  tag="h2"
                  className="home-heading text-2xl md:text-3xl font-bold text-[var(--gold-bright)]"
                  delay={40}
                  duration={1}
                  ease="power3.out"
                  splitType="chars"
                  from={{ opacity: 0, y: 40 }}
                  to={{ opacity: 1, y: 0 }}
                />
                <div className="text-[#bea674] text-sm md:text-base mt-1">
                  <BlurText
                    text="AOT:R clips, updates and moments from the community."
                    delay={200}
                    animateBy="words"
                    direction="top"
                    enabled={false}
                    onAnimationComplete={handleAnimationComplete}
                    className="text-1xl mb-2"
                  />
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#120803] to-transparent" />
              <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#120803] to-transparent" />
              <VideoSlider />
            </div>
          </section>
        </ScrollReveal>

        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--gold-soft)] to-transparent opacity-20 mb-10 md:mb-14" />
        </div>

        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
            <div>
              <SplitText
                text="Stock Restocker"
                tag="h2"
                className="home-heading text-2xl md:text-3xl font-bold text-[var(--gold-bright)]"
                delay={40}
                duration={1}
                ease="power3.out"
                splitType="chars"
                from={{ opacity: 0, y: 40 }}
                to={{ opacity: 1, y: 0 }}
              />
              <div className="text-[#bea674] text-sm md:text-base mt-1">
                <BlurText
                  text="Track limited-time stocks and cosmetics so you never miss out."
                  delay={200}
                  animateBy="words"
                  enabled={false}
                  direction="top"
                  onAnimationComplete={handleAnimationComplete}
                  className="text-1xl mb-2"
                />
              </div>
            </div>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1a0f06]/60 border border-[#885214]/40 text-xs text-[#bea674]">
              <Sparkles className="w-4 h-4 text-[var(--gold-bright)]" />
              Live restocks for active traders
            </span>
          </div>

          <div className="rounded-2xl bg-[#1a0f06]/70 border border-[rgba(232,178,69,0.18)] shadow-[0_0_35px_rgba(0,0,0,0.7)] p-4 md:p-5">
            <StockRestocker />
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-12">
          <SplitText
            text="AOT:R Values Features"
            tag="h2"
            className="home-heading text-3xl font-bold text-[var(--gold-bright)] mb-2"
            delay={40}
            duration={1}
            ease="power3.out"
            splitType="chars"
            from={{ opacity: 0, y: 40 }}
            to={{ opacity: 1, y: 0 }}
          />
         <p className="text-[#bea674] mb-8 text-sm md:text-base max-w-xl">
            <GradientText variant="silver">
              Everything you need for successful Attack on Titan Revolution trading — from accurate values to smarter tools and safer deals.
            </GradientText>
          </p>

          <div className="grid sm:grid-cols-2 gap-5 md:gap-6">
            {[{
              to: "/value-list",
              icon: LineChart,
              label: "Values",
              title: "Real-Time Values",
              desc: "Manually curated values based on active trades, demand and market trends.",
              cta: "Open value list →"
            },{
              to: "/trade-ads",
              icon: Sparkles,
              label: "Trading",
              title: "Trade Ads",
              desc: "Post your offers and find traders looking for the exact items you have.",
              cta: "Browse trade ads →"
            },{
              to: "/calculator",
              icon: Calculator,
              label: "Tools",
              title: "Smart Trade Calculator",
              desc: "Compare offers, calculate total value on both sides and avoid one-sided trades.",
              cta: "Use calculator →"
            },{
              to: "/value-changes",
              icon: Shield,
              label: "Safety",
              title: "value Changes",
              desc: "Check value changes logs and stay updated before you trade.",
              cta: "View changes →"
            }].map((card, i) => {
              const Icon = card.icon;
              return (
                <BorderGlow
                  key={i}
                  edgeSensitivity={30}
                  glowColor="232 178 69"
                  backgroundColor="#160b04"
                  borderRadius={28}
                  glowRadius={40}
                  glowIntensity={1}
                  coneSpread={25}
                  animated={false}
                  colors={['#FFD700', '#FFC94D', '#FFB347']}
                >
                  <Link to={card.to} className="group block rounded-2xl p-5 md:p-6 transition-transform duration-200 hover:-translate-y-1">
                    <div className="flex items-center justify-between mb-3">
                      <Icon className="w-8 h-8 text-[var(--gold-bright)] opacity-90" />
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--gold-soft)]">{card.label}</span>
                    </div>

                    <h3 className="text-xl font-semibold mb-1">
                      <GradientText variant="gold">
                        {card.title}
                      </GradientText>
                    </h3>

                    <p className="text-[#bea674] text-sm mb-3">
                      <GradientText variant="silver">
                        {card.desc}
                      </GradientText>
                    </p>

                    <span className="text-[var(--gold-soft)] text-sm group-hover:text-[var(--gold-bright)]">
                      {card.cta}
                    </span>
                  </Link>
                </BorderGlow>
              );
            })}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-10 md:pb-16">
          <FAQSection />
        </section>
      </div>
    </div>
  );
};