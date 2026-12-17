import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";
import { INK, PAPER_WARM, RED, GOLD, FONT_DISPLAY, FONT_HEAVY, halftone } from "../Shared/cutout";

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-10">
    <h2
      className="mb-3 pb-2"
      style={{
        fontFamily: FONT_DISPLAY,
        fontSize: 19,
        letterSpacing: "0.03em",
        textTransform: "uppercase",
        color: INK,
        borderBottom: `2px solid ${INK}`,
      }}
    >
      {title}
    </h2>
    <div
      className="leading-relaxed space-y-3"
      style={{ color: INK, opacity: 0.78, fontSize: 14, fontWeight: 600 }}
    >
      {children}
    </div>
  </div>
);

const linkStyle: React.CSSProperties = { color: RED, textDecoration: "underline" };

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div
      className="max-w-3xl mx-auto px-6 py-14"
      style={{ color: INK, fontFamily: "Arial, sans-serif" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ color: INK, opacity: 0.04, ...halftone }}
      />

      <Link
        to="/"
        className="inline-flex items-center gap-2 transition mb-10 text-sm"
        style={{ fontFamily: FONT_HEAVY, fontSize: 12, color: INK }}
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={3} />
        Back to Home
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <span
          style={{
            width: 44,
            height: 44,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: GOLD,
            border: `3px solid ${INK}`,
            boxShadow: `3px 3px 0 ${INK}`,
            transform: "rotate(-3deg)",
          }}
        >
          <Shield className="w-6 h-6" style={{ color: INK }} strokeWidth={2.5} />
        </span>
        <h1
          style={{
            fontFamily: FONT_HEAVY,
            fontSize: "clamp(1.8rem, 5vw, 2.6rem)",
            margin: 0,
            transform: "rotate(-1.5deg)",
          }}
        >
          Privacy{" "}
          <span
            style={{
              display: "inline-block",
              fontFamily: FONT_DISPLAY,
              color: PAPER_WARM,
              background: RED,
              padding: "0 0.09em",
              transform: "rotate(2deg) skew(-6deg)",
            }}
          >
            Policy
          </span>
        </h1>
      </div>
      <p
        className="mb-10"
        style={{ fontFamily: FONT_DISPLAY, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: INK, opacity: 0.55 }}
      >
        Last updated: May 3, 2026
      </p>

      <Section title="1. Introduction">
        <p>
          Welcome to <strong>AOT:R Value Hub</strong> ("we", "us", or "our"), operated at{" "}
          <span>aotrvalue.com</span>. This Privacy Policy explains how we collect, use, and
          protect information when you visit our website.
        </p>
        <p>
          AOT:R Value Hub is a third-party fan site and is not affiliated with, endorsed by, or connected to Attack on
          Titan Revolution or Roblox Corporation in any way.
        </p>
      </Section>

      <Section title="2. Information We Collect">
        <p>We may collect the following types of information:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>
            <strong>Account information</strong> — email address when you
            register or log in.
          </li>
          <li>
            <strong>Trade advertisements</strong> — content you voluntarily submit, such as
            trade posts and Discord usernames.
          </li>
          <li>
            <strong>Usage data</strong> — anonymous data such as pages visited and time
            spent, collected via standard web analytics.
          </li>
          <li>
            <strong>Cookies</strong> — small files stored in your browser to maintain your
            session and preferences.
          </li>
        </ul>
        <p>We do not collect payment information. We do not knowingly collect data from children under 13.</p>
      </Section>

      <Section title="3. How We Use Your Information">
        <p>We use collected information to:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Operate and maintain the website and its features.</li>
          <li>Display trade advertisements you create.</li>
          <li>Authenticate your account securely.</li>
          <li>Improve the website experience through aggregate analytics.</li>

        </ul>
        <p>We do not sell, rent, or trade your personal information to third parties.</p>
      </Section>

      <Section title="4. Google AdSense & Third-Party Advertising">
        <p>
          We use <strong>Google AdSense</strong> to display advertisements. Google may use
          cookies and similar technologies to show ads based on your prior visits to this and other websites.
        </p>
        <p>
          You can opt out of personalised advertising by visiting{" "}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            Google Ad Settings
          </a>{" "}
          or{" "}
          <a
            href="https://www.aboutads.info/choices"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            aboutads.info
          </a>
          .
        </p>
      </Section>

      <Section title="5. Data Storage & Security">
        <p>
          User data is stored securely using <strong>Supabase</strong>, which employs
          industry-standard encryption in transit and at rest. We implement reasonable security measures, but no
          method of transmission over the internet is 100% secure.
        </p>
      </Section>

      <Section title="6. Your Rights">
        <p>Depending on your location, you may have the right to:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Access the personal data we hold about you.</li>
          <li>Request correction or deletion of your data.</li>
          <li>Object to or restrict certain processing.</li>
        </ul>
        <p>
          To exercise any of these rights, contact us via our{" "}
          <a
            href="https://discord.gg/tradingcorps"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            Discord server
          </a>
          .
        </p>
      </Section>

      <Section title="7. Links to Third-Party Sites">
        <p>
          Our website may contain links to external sites (e.g., Discord, Roblox). We are not responsible for the
          privacy practices or content of those sites. We encourage you to review their privacy policies.
        </p>
      </Section>

      <Section title="8. Changes to This Policy">
        <p>
          We may update this Privacy Policy from time to time. Changes will be reflected by updating the "Last
          updated" date above. Continued use of the site after changes constitutes acceptance.
        </p>
      </Section>

      <Section title="9. Contact">
        <p>
          If you have any questions about this Privacy Policy, please reach out via our{" "}
          <a
            href="https://discord.gg/tradingcorps"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            Discord server
          </a>
          .
        </p>
      </Section>

      <div
        className="pt-8 flex gap-6 text-sm"
        style={{ borderTop: `2px dashed ${INK}`, fontFamily: FONT_HEAVY, fontSize: 12 }}
      >
        <Link to="/terms" style={{ color: RED }}>Terms of Service</Link>
        <Link to="/" style={{ color: INK }}>Home</Link>
      </div>

    </div>
  );
};
