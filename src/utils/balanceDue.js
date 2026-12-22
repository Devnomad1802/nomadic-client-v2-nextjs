// Partial-payment balance is due N days before departure. N is per-trip
// (admin-configurable via trip.balanceDueDays); falls back to the default.
// Single source — use everywhere a due date is shown or calculated.
export const BALANCE_DUE_DAYS_BEFORE = 15; // platform default when a trip has none

export const resolveBalanceDueDays = (balanceDueDays) => {
  const n = Math.floor(Number(balanceDueDays));
  return Number.isFinite(n) && n > 0 ? n : BALANCE_DUE_DAYS_BEFORE;
};

export const balanceDueDate = (departure, balanceDueDays) => {
  if (!departure) return null;
  const d = new Date(departure);
  if (isNaN(d)) return null;
  d.setDate(d.getDate() - resolveBalanceDueDays(balanceDueDays));
  return d;
};

export const fmtDueDate = (departure, balanceDueDays) => {
  const d = balanceDueDate(departure, balanceDueDays);
  return d
    ? d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : "";
};
