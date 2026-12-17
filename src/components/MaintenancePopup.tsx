import React, { useEffect } from 'react';
import { Wrench, MessageCircle, ExternalLink } from 'lucide-react';
import { INK, PAPER, PAPER_WARM, RED, GOLD, FONT_DISPLAY, FONT_HEAVY, WashiTape, cutoutButton, paperLift } from '../Shared/cutout';

export const MaintenancePopup: React.FC = () => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden p-4"
      style={{ background: "rgba(16,15,18,0.85)" }}
    >
      <div
        className="relative w-full max-w-md mx-4"
        style={{
          background: PAPER_WARM,
          border: `3px solid ${INK}`,
          boxShadow: `9px 9px 0 ${RED}`,
          transform: "rotate(-1deg)",
        }}
      >
        <WashiTape rotate={-5} color={GOLD} />

        <div className="p-8">
          {/* Icon + Title */}
          <div className="text-center mb-6">
            <div
              className="inline-flex items-center justify-center w-14 h-14 mb-4"
              style={{
                border: `3px solid ${INK}`,
                background: GOLD,
                boxShadow: `3px 3px 0 ${INK}`,
                transform: "rotate(-3deg)",
              }}
            >
              <Wrench className="w-6 h-6" style={{ color: INK }} strokeWidth={2.5} />
            </div>
            <h1
              style={{
                fontFamily: FONT_DISPLAY,
                fontWeight: 400,
                fontSize: 30,
                lineHeight: 1,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                margin: 0,
                color: INK,
                transform: "skew(-5deg)",
              }}
            >
              Under Maintenance
            </h1>
          </div>

          {/* Status indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: RED }} />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: RED }} />
            </span>
            <span
              className="text-sm"
              style={{ fontFamily: FONT_DISPLAY, letterSpacing: "0.08em", textTransform: "uppercase", color: INK, opacity: 0.75 }}
            >
              Maintenance in Progress
            </span>
          </div>

          {/* Notice card */}
          <div
            className="p-5 mb-6"
            style={{ border: `2px dashed ${INK}`, background: PAPER }}
          >
            <p className="text-sm leading-relaxed text-center" style={{ fontWeight: 700, color: INK, opacity: 0.8 }}>
              We are currently performing updates. The site will be back shortly.
            </p>
          </div>

          {/* Downtime estimate */}
          <div
            className="p-4 mb-6 text-center"
            style={{
              border: `2px solid ${INK}`,
              background: PAPER,
              boxShadow: `3px 3px 0 ${INK}`,
              transform: "rotate(0.5deg)",
            }}
          >
            <p
              className="text-xs mb-1"
              style={{ fontFamily: FONT_DISPLAY, fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: RED }}
            >
              Estimated downtime
            </p>
            <p style={{ fontFamily: FONT_HEAVY, fontSize: 16, color: INK }}>Coming Back Soon</p>
          </div>

          {/* Discord CTA */}
          <div className="text-center">
            <a
              href="https://discord.gg/tradingcorps"
              target="_blank"
              rel="noopener noreferrer"
              onMouseOver={(e) => paperLift(e, true)}
              onMouseOut={(e) => paperLift(e, false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm"
              style={cutoutButton({ background: INK, color: PAPER_WARM })}
            >
              <MessageCircle className="w-4 h-4" />
              Join Our Discord
              <ExternalLink className="w-3.5 h-3.5 opacity-60" />
            </a>
            <p
              className="text-xs mt-2"
              style={{ fontFamily: FONT_DISPLAY, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: INK, opacity: 0.5 }}
            >
              Stay updated and connect with other traders
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 text-center" style={{ borderTop: `2px dashed ${INK}` }}>
          <p
            className="text-xs"
            style={{ fontFamily: FONT_DISPLAY, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: INK, opacity: 0.5 }}
          >
            AOT:R Value Hub
          </p>
        </div>
      </div>
    </div>
  );
};
