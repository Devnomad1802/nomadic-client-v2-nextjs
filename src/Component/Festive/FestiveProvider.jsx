"use client";

import React, { createContext, useContext } from "react";
import { useGetFestiveThemeQuery } from "@/services/FestiveApi";
import "./festive.css";

const FestiveContext = createContext({ activeTheme: "off" });

export function useFestiveTheme() {
  return useContext(FestiveContext);
}

/**
 * Provides the active festive theme ID to both the ambient overlay and footer strip.
 * Uses the SSR-fetched `initialTheme` for instant, flicker-free render, and refreshes
 * quietly from `/api/festive-theme` on mount so admin toggles appear promptly.
 */
export default function FestiveProvider({ initialTheme = "off", children }) {
  const { data } = useGetFestiveThemeQuery(undefined, {
    refetchOnFocus: false,
    refetchOnReconnect: false,
  });

  const activeTheme =
    data && typeof data.activeTheme === "string"
      ? data.activeTheme
      : initialTheme || "off";

  return (
    <FestiveContext.Provider value={{ activeTheme }}>
      {children}
    </FestiveContext.Provider>
  );
}
