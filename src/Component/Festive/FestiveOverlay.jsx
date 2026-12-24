"use client";

import React, { useEffect, useState } from "react";
import { useFestiveTheme } from "./FestiveProvider";
import { resolveFestiveTheme } from "./registry";

/**
 * Fixed, non-interactive viewport layer for the active festive theme.
 * Skips rendering entirely when the theme is "off" or when the user prefers
 * reduced motion.
 */
export default function FestiveOverlay() {
  const { activeTheme } = useFestiveTheme();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  if (reduceMotion) return null;
  const theme = resolveFestiveTheme(activeTheme);
  if (!theme?.Overlay) return null;

  const Overlay = theme.Overlay;
  return (
    <div className="nt-festive-overlay" aria-hidden="true">
      <Overlay />
    </div>
  );
}
