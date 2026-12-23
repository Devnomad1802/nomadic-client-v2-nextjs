import { api } from "../utils/api";
import { baseUrl } from "../utils/api";

// RTK query so the page can also refresh partners client-side if needed.
const TravelEssentialsApis = api.injectEndpoints({
  overrideExisting: false,
  endpoints: (builder) => ({
    getTravelPartners: builder.query({
      query: () => ({ url: "/travel-essentials", method: "GET" }),
    }),
  }),
});

export const { useGetTravelPartnersQuery } = TravelEssentialsApis;

// Fire-and-forget outbound-click attribution. Never blocks the link: uses
// sendBeacon when available, falls back to a keepalive fetch. Failures are
// swallowed — attribution is best-effort and must not break navigation.
export const trackPartnerClick = (id) => {
  if (!id || typeof window === "undefined") return;
  const url = `${baseUrl}/travel-essentials/${id}/click`;
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url);
      return;
    }
  } catch {
    /* fall through to fetch */
  }
  try {
    fetch(url, { method: "POST", keepalive: true }).catch(() => {});
  } catch {
    /* ignore */
  }
};
