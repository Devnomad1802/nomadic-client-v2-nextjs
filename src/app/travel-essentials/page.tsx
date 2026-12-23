import React from "react";
import type { Metadata } from "next";
import TravelEssentials from "@/PageComponents/TravelEssentials";
import { getTravelPartners } from "@/utils/serverFetch";

const OG_IMAGE =
  "https://nomadic-townies-assets.sgp1.cdn.digitaloceanspaces.com/about-images/aboutbg1.jpg";

export const metadata: Metadata = {
  title: "Travel Essentials — Book Hotels, Flights, Tours & Visas | Nomadic Townies",
  description:
    "The tools we actually use to plan trips — hotels, flights, tours, ferries and visa services from trusted partners. Hand-picked, well-reviewed, and bookable online.",
  keywords:
    "travel essentials, book hotels, cheap flights, tours and activities, ferry booking, eVisa, travel booking tools, Nomadic Townies travel partners",
  alternates: {
    canonical: "https://www.nomadictownies.com/travel-essentials",
  },
  openGraph: {
    type: "website",
    url: "https://www.nomadictownies.com/travel-essentials",
    siteName: "Nomadic Townies",
    title: "Travel Essentials — Everything You Need to Book Your Trip",
    description:
      "Hand-picked, trusted partners for hotels, flights, tours, ferries and visas — the kit we reach for on every trip.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Nomadic Townies Travel Essentials" }],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Travel Essentials — Everything You Need to Book Your Trip",
    description:
      "Hand-picked, trusted partners for hotels, flights, tours, ferries and visas.",
    images: [OG_IMAGE],
  },
};

export default async function Page() {
  const res = await getTravelPartners().catch(() => null);
  const partners = (res?.data as unknown[]) || [];

  return <TravelEssentials initialPartners={partners} />;
}
