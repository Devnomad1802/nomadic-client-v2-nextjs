"use client";

import React from "react";

/* Deterministic particle configs — zero Math.random() so SSR/client match cleanly. */
const FLAKES = [
  { left: "4%",  size: 5, dur: 17, delay: -2,  drift: 16, op: 0.58, desktopOnly: false },
  { left: "11%", size: 4, dur: 22, delay: -9,  drift: -14, op: 0.45, desktopOnly: true },
  { left: "18%", size: 6, dur: 15, delay: -5,  drift: 20, op: 0.62, desktopOnly: false },
  { left: "26%", size: 3, dur: 24, delay: -14, drift: -18, op: 0.40, desktopOnly: true },
  { left: "34%", size: 5, dur: 19, delay: -1,  drift: 14, op: 0.50, desktopOnly: false },
  { left: "42%", size: 4, dur: 21, delay: -12, drift: -16, op: 0.46, desktopOnly: true },
  { left: "50%", size: 6, dur: 16, delay: -7,  drift: 18, op: 0.55, desktopOnly: false },
  { left: "58%", size: 3, dur: 25, delay: -16, drift: -12, op: 0.42, desktopOnly: true },
  { left: "65%", size: 5, dur: 18, delay: -4,  drift: 15, op: 0.56, desktopOnly: false },
  { left: "73%", size: 4, dur: 23, delay: -11, drift: -20, op: 0.48, desktopOnly: true },
  { left: "80%", size: 6, dur: 16, delay: -8,  drift: 12, op: 0.60, desktopOnly: false },
  { left: "88%", size: 4, dur: 20, delay: -3,  drift: -16, op: 0.46, desktopOnly: true },
  { left: "94%", size: 5, dur: 19, delay: -13, drift: 10, op: 0.54, desktopOnly: false },
  { left: "7%",  size: 3, dur: 26, delay: -18, drift: 12, op: 0.36, desktopOnly: true },
  { left: "30%", size: 4, dur: 20, delay: -6,  drift: -10, op: 0.44, desktopOnly: false },
  { left: "46%", size: 3, dur: 24, delay: -15, drift: 14, op: 0.38, desktopOnly: true },
  { left: "62%", size: 4, dur: 21, delay: -10, drift: -14, op: 0.46, desktopOnly: false },
  { left: "84%", size: 3, dur: 23, delay: -19, drift: 12, op: 0.38, desktopOnly: true },
];

const SPARKLES = [
  { left: "8%",  top: "14%", size: 12, dur: 5.5, delay: -1.0, op: 0.5 },
  { left: "92%", top: "18%", size: 10, dur: 6.2, delay: -2.4, op: 0.45 },
  { left: "15%", top: "62%", size: 9,  dur: 7.0, delay: -3.2, op: 0.38 },
  { left: "89%", top: "54%", size: 11, dur: 5.8, delay: -0.6, op: 0.44 },
  { left: "76%", top: "10%", size: 9,  dur: 6.8, delay: -4.1, op: 0.40 },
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
          className="nt-snow-sparkle"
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
};

export default christmasNewYearTheme;
