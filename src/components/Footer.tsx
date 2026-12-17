import React from 'react';
import { ExternalLink, Mail, Home, List, Calculator, Shield, ScrollText, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { INK, PAPER_WARM, RED, GOLD, FONT_DISPLAY, FONT_HEAVY, halftone } from '../Shared/cutout';

const FooterLink: React.FC<{ to?: string; href?: string; icon: React.ReactNode; label: string }> = ({
  to,
  href,
  icon,
  label,
}) => {
  const cls = "flex items-center gap-2 transition-colors hover:text-[#ed0623]";
  const style: React.CSSProperties = { color: INK, opacity: 0.75, fontFamily: FONT_HEAVY, fontSize: 12 };
  const inner = (
    <>
      {icon}
      <span>{label}</span>
    </>
  );
  return to ? (
    <Link to={to} className={cls} style={style}>{inner}</Link>
  ) : (
    <a href={href} target="_blank" rel="noreferrer" className={cls} style={style}>{inner}</a>
  );
};

const FooterHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    className="inline-block font-semibold text-sm mb-3"
    style={{
      fontFamily: FONT_DISPLAY,
      fontSize: 14,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      background: INK,
      color: PAPER_WARM,
      padding: "2px 10px",
      transform: "rotate(-1.5deg) skew(-5deg)",
      boxShadow: `2px 2px 0 ${GOLD}`,
    }}
  >
    {children}
  </span>
);

export const Footer: React.FC = () => {
  return (
    <footer
      className="relative mt-16"
      style={{
        background: PAPER_WARM,
        borderTop: `3px solid ${INK}`,
        boxShadow: `inset 0 12px 0 rgba(16,15,18,0.04)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ color: INK, opacity: 0.05, ...halftone }}
      />

      <div className="relative max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-10">

          <div className="col-span-2 sm:col-span-1">
            <span
              className="inline-block text-xl mb-4"
              style={{
                fontFamily: FONT_DISPLAY,
                letterSpacing: "0.03em",
                textTransform: "uppercase",
                background: RED,
                color: "#fff",
                padding: "2px 12px",
                transform: "rotate(-2deg) skew(-6deg)",
                boxShadow: `3px 3px 0 ${INK}`,
              }}
            >
              AOT:R Value Hub
            </span>

            <p
              className="text-sm leading-relaxed max-w-xs"
              style={{ color: INK, opacity: 0.7, fontWeight: 700 }}
            >
              aotrvalue.com is a 3rd party site not affiliated with Attack on Titan Revolution or Roblox.
            </p>
          </div>

          <div>
            <FooterHeading>Navigation</FooterHeading>
            <ul className="space-y-2 text-sm">
              <li><FooterLink to="/" icon={<Home className="w-4 h-4" />} label="Home" /></li>
              <li><FooterLink to="/value-list" icon={<List className="w-4 h-4" />} label="Value List" /></li>
              <li><FooterLink to="/calculator" icon={<Calculator className="w-4 h-4" />} label="Calculator" /></li>
            </ul>
          </div>

          <div>
            <FooterHeading>Community</FooterHeading>
            <ul className="space-y-2 text-sm">
              <li><FooterLink to="/trade-ads" icon={<Shield className="w-4 h-4" />} label="Trade Ads" /></li>
              <li>
                <FooterLink
                  href="https://discord.gg/tradingcorps"
                  icon={<ExternalLink className="w-4 h-4" />}
                  label="Discord"
                />
              </li>
            </ul>
          </div>

          <div>
            <FooterHeading>Support</FooterHeading>
            <ul className="space-y-2 text-sm">
              <li>
                <FooterLink
                  href="https://discord.gg/tradingcorps"
                  icon={<Mail className="w-4 h-4" />}
                  label="Contact Us"
                />
              </li>
              <li><FooterLink to="/privacy" icon={<Lock className="w-4 h-4" />} label="Privacy Policy" /></li>
              <li><FooterLink to="/terms" icon={<ScrollText className="w-4 h-4" />} label="Terms of Service" /></li>
            </ul>
          </div>

        </div>

        <div className="mt-12 pt-5 text-center" style={{ borderTop: `2px dashed ${INK}` }}>
          <p
            className="text-xs sm:text-sm"
            style={{ fontFamily: FONT_DISPLAY, letterSpacing: "0.08em", textTransform: "uppercase", color: INK, opacity: 0.6 }}
          >
            © 2026 AOT:R Value Hub — Not affiliated with AoT:R or Roblox.
          </p>
        </div>

      </div>
    </footer>
  );
};
