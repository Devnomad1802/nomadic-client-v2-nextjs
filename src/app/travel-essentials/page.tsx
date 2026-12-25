import React from "react";
import type { Metadata } from "next";
import TravelEssentials from "@/PageComponents/TravelEssentials";
import { getTravelPartners } from "@/utils/serverFetch";

export const revalidate = 60;

const OG_IMAGE =
  "https://nomadic-townies-assets.sgp1.cdn.digitaloceanspaces.com/about-images/aboutbg1.jpg";

export const metadata: Metadata = {
  title: "Travel Essentials — Things We Actually Use & Recommend | Nomadic Townies",
  description:
    "A curated list of gear, cards, connectivity, and travel essentials our hosts actually pack and recommend.",
  alternates: {
    canonical: "https://www.nomadictownies.com/travel-essentials",
  },
  openGraph: {
    type: "website",
    url: "https://www.nomadictownies.com/travel-essentials",
    siteName: "Nomadic Townies",
    title: "Travel Essentials — Nomadic Townies",
    description:
      "A calm, curated list of things our hosts actually use and recommend on trips.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Nomadic Townies Travel Essentials" }],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Travel Essentials — Nomadic Townies",
    description:
      "A curated list of things our hosts actually use and recommend on trips.",
    images: [OG_IMAGE],
  },
};

export default async function Page() {
  const res = await getTravelPartners().catch(() => null);
  const partners = Array.isArray(res?.data) ? res.data : [];
  const categories = Array.isArray(res?.categories) ? res.categories : [];

  return (
    <TravelEssentials
      initialPartners={partners}
      initialCategories={categories}
    />
  );
}
