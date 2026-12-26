/*
 * Booking-funnel events for GA4.
 *
 * The admin's Growth > Conversions tab asks the server for the booking funnel,
 * and the server reads these four GA4 event names (nomadic-server-v2,
 * services/growth/ga4.js → funnelEvents):
 *   experience_view → batch_select → booking_start → checkout_start
 * Payment confirmed is counted by the server from real bookings, not from here.
 *
 * GA4 is loaded through Google Tag Manager, which shares window.dataLayer with
 * the Google tag. We push gtag-style commands (the `arguments` object) so the
 * Google tag sends them to GA4 directly, with whatever consent the visitor gave.
 * Only trip/batch facts are sent: never names, emails, phones or IDs of people.
 */

export const FUNNEL_EVENTS = Object.freeze({
  EXPERIENCE_VIEW: "experience_view",
  BATCH_SELECT: "batch_select",
  BOOKING_START: "booking_start",
  CHECKOUT_START: "checkout_start",
  HERO_CTA_CLICK: "hero_cta_click",
  VISA_HELP_SUBMIT: "visa_help_submit",
});

const ALLOWED = new Set(Object.values(FUNNEL_EVENTS));

function gtag() {
  window.dataLayer = window.dataLayer || [];
  // gtag.js only treats Arguments objects as commands, so keep `arguments`.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

// Builds the shared trip fields from a raw trip record.
export function tripParams(trip) {
  if (!trip) return {};
  const out = {};
  if (trip._id) out.trip_id = String(trip._id);
  if (trip.title) out.trip_title = String(trip.title).slice(0, 100);
  if (trip.destination) out.destination = String(trip.destination).slice(0, 100);
  if (trip.bookingMode) out.booking_mode = String(trip.bookingMode);
  return out;
}

export function trackFunnel(name, params = {}) {
  if (typeof window === "undefined" || !ALLOWED.has(name)) return;
  try {
    const clean = {};
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined || v === null || v === "") return;
      clean[k] = typeof v === "number" && !Number.isFinite(v) ? undefined : v;
    });
    gtag("event", name, clean);
  } catch {
    /* tracking must never break booking */
  }
}
