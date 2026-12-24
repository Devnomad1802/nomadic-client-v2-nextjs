"use client";

import React from "react";
import { useFestiveTheme } from "./FestiveProvider";
import { resolveFestiveTheme } from "./registry";

/**
 * Optional decorative accent anchored to the header logo (e.g. a small Santa hat).
 * Renders nothing when the festive theme is "off" or has no LogoAccent.
 */
export default function FestiveLogoAccent() {
  const { activeTheme } = useFestiveTheme();
  const theme = resolveFestiveTheme(activeTheme);
  if (!theme?.LogoAccent) return null;

  const LogoAccent = theme.LogoAccent;
  return <LogoAccent />;
}
