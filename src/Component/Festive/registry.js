import christmasNewYearTheme from "./themes/ChristmasNewYear";

/**
 * Pluggable festive theme registry.
 *
 * To add a new festival (e.g. Diwali, Holi):
 *   1. Create `themes/<Festival>.jsx` exporting `{ id, label, Overlay, FooterStrip, LogoAccent? }`.
 *   2. Register it below under the exact ID configured on the server.
 */
export const FESTIVE_REGISTRY = {
  christmas_new_year: christmasNewYearTheme,
};

export function resolveFestiveTheme(themeId) {
  if (!themeId || themeId === "off") return null;
  return FESTIVE_REGISTRY[themeId] || null;
}
