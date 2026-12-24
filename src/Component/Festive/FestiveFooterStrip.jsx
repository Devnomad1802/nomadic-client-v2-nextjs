"use client";

import React from "react";
import { useFestiveTheme } from "./FestiveProvider";
import { resolveFestiveTheme } from "./registry";

/**
 * Slim seasonal strip rendered inside the footer when a festive theme is active.
 * Renders nothing (zero DOM height) when the theme is "off".
 */
export default function FestiveFooterStrip() {
  const { activeTheme } = useFestiveTheme();
  const theme = resolveFestiveTheme(activeTheme);
  if (!theme?.FooterStrip) return null;

  const FooterStrip = theme.FooterStrip;
  return <FooterStrip />;
}
