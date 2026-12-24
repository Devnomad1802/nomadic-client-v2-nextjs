"use client";

import React from "react";

/* Deterministic particle configs — zero Math.random() so SSR/client match cleanly. */
const FLAKES = [
  { left: "4%",  size: 6, dur: 17, delay: -2,  drift: 16, op: 0.78, desktopOnly: false },
  { left: "11%", size: 4, dur: 22, delay: -9,  drift: -14, op: 0.62, desktopOnly: true },
  { left: "18%", size: 6, dur: 15, delay: -5,  drift: 20, op: 0.80, desktopOnly: false },
  { left: "26%", size: 4, dur: 24, delay: -14, drift: -18, op: 0.56, desktopOnly: true },
  { left: "34%", size: 5, dur: 19, delay: -1,  drift: 14, op: 0.70, desktopOnly: false },
  { left: "42%", size: 4, dur: 21, delay: -12, drift: -16, op: 0.64, desktopOnly: true },
  { left: "50%", size: 6, dur: 16, delay: -7,  drift: 18, op: 0.74, desktopOnly: false },
  { left: "58%", size: 4, dur: 25, delay: -16, drift: -12, op: 0.58, desktopOnly: true },
  { left: "65%", size: 5, dur: 18, delay: -4,  drift: 15, op: 0.74, desktopOnly: false },
  { left: "73%", size: 4, dur: 23, delay: -11, drift: -20, op: 0.66, desktopOnly: true },
  { left: "80%", size: 6, dur: 16, delay: -8,  drift: 12, op: 0.80, desktopOnly: false },
  { left: "88%", size: 5, dur: 20, delay: -3,  drift: -16, op: 0.64, desktopOnly: true },
  { left: "94%", size: 5, dur: 19, delay: -13, drift: 10, op: 0.72, desktopOnly: false },
  { left: "7%",  size: 4, dur: 26, delay: -18, drift: 12, op: 0.54, desktopOnly: true },
  { left: "30%", size: 5, dur: 20, delay: -6,  drift: -10, op: 0.64, desktopOnly: false },
  { left: "46%", size: 4, dur: 24, delay: -15, drift: 14, op: 0.56, desktopOnly: true },
  { left: "62%", size: 5, dur: 21, delay: -10, drift: -14, op: 0.66, desktopOnly: false },
  { left: "84%", size: 4, dur: 23, delay: -19, drift: 12, op: 0.56, desktopOnly: true },
];

/* Subtle champagne-gold sparkles spread across the full viewport height
   so the New Year shimmer shows on light/white sections as well as the hero. */
const SPARKLES = [
  { left: "6%",  top: "12%", size: 11, dur: 5.5, delay: -1.0, op: 0.52, desktopOnly: false },
  { left: "92%", top: "16%", size: 10, dur: 6.2, delay: -2.4, op: 0.48, desktopOnly: false },
  { left: "76%", top: "9%",  size: 9,  dur: 6.8, delay: -4.1, op: 0.42, desktopOnly: true },
  { left: "24%", top: "28%", size: 9,  dur: 6.4, delay: -1.8, op: 0.38, desktopOnly: true },
  { left: "82%", top: "36%", size: 10, dur: 5.9, delay: -3.5, op: 0.42, desktopOnly: true },
  { left: "11%", top: "48%", size: 11, dur: 6.6, delay: -0.9, op: 0.44, desktopOnly: true },
  { left: "89%", top: "56%", size: 11, dur: 5.8, delay: -0.6, op: 0.46, desktopOnly: false },
  { left: "44%", top: "64%", size: 8,  dur: 7.2, delay: -2.9, op: 0.34, desktopOnly: true },
  { left: "16%", top: "73%", size: 10, dur: 6.1, delay: -3.2, op: 0.42, desktopOnly: true },
  { left: "72%", top: "78%", size: 9,  dur: 6.9, delay: -1.5, op: 0.40, desktopOnly: true },
  { left: "93%", top: "86%", size: 10, dur: 6.3, delay: -4.4, op: 0.44, desktopOnly: true },
];

function FourPointStar({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
    </svg>
  );
}

function SnowGlyph({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
    </svg>
  );
}

/* Small Santa hat perched lightly on the header wordmark (brand clay-red + warm cream). */
export function ChristmasNewYearLogoAccent() {
  return (
    <svg
      className="nt-festive-logo-accent"
      viewBox="0 0 32 24"
      fill="none"
      aria-hidden="true"
    >
      {/* Hat cone */}
      <path
        d="M5 17C6.8 8.8 12.6 3.5 21.5 3.6C24.2 3.6 26.8 5 28 7.5C25.2 6.6 22.8 7.2 21.2 9.4C19.6 11.7 19.4 14.5 19.2 17H5Z"
        fill="#CF4A2C"
      />
      {/* Subtle fold shadow */}
      <path
        d="M15.8 17C16.2 12.8 17.8 9.2 21 6.7C22.4 5.6 24 5 25.6 5.2C23.5 6.4 21.9 7.8 20.9 9.7C19.6 12.1 19.3 14.6 19.2 17H15.8Z"
        fill="#B83F23"
      />
      {/* White fur brim */}
      <rect x="3" y="15.5" width="18.2" height="5" rx="2.5" fill="#FFFDF9" stroke="#D8CFC0" strokeWidth="0.7" />
      {/* Pom-pom */}
      <circle cx="28.3" cy="8.2" r="2.7" fill="#FFFDF9" stroke="#D8CFC0" strokeWidth="0.7" />
    </svg>
  );
}

export function ChristmasNewYearOverlay() {
  return (
    <>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={`nt-snow-flake${f.desktopOnly ? " nt-snow-flake--desktop-only" : ""}`}
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            "--flake-drift": `${f.drift}px`,
            "--flake-opacity": f.op,
          }}
        />
      ))}
      {SPARKLES.map((s, i) => (
        <span
          key={`sp-${i}`}
          className={`nt-snow-sparkle${s.desktopOnly ? " nt-snow-sparkle--desktop-only" : ""}`}
          style={{
            left: s.left,
            top: s.top,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
            "--sparkle-opacity": s.op,
          }}
        >
          <FourPointStar size={s.size} />
        </span>
      ))}
    </>
  );
}

export function ChristmasNewYearFooterStrip() {
  return (
    <div className="nt-festive-strip" role="note" aria-label="Seasonal greeting">
      <div className="nt-festive-strip-inner">
        <span className="nt-festive-strip-accent">
          <SnowGlyph size={14} />
        </span>
        <span>
          Season&apos;s Greetings &amp; Happy New Year — wishing you warm journeys ahead
        </span>
        <span className="nt-festive-strip-accent">
          <FourPointStar size={13} />
        </span>
      </div>
    </div>
  );
}

const christmasNewYearTheme = {
  id: "christmas_new_year",
  label: "Christmas & New Year",
  Overlay: ChristmasNewYearOverlay,
  FooterStrip: ChristmasNewYearFooterStrip,
  LogoAccent: ChristmasNewYearLogoAccent,
};

export default christmasNewYearTheme;
