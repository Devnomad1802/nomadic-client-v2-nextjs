"use client";

import React from "react";
import { trackPartnerClick } from "@/services/travelEssentialsApi";

const monogram = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

/**
 * Calm, non-commercial recommendation card shared between /travel-essentials
 * and the understated "What we packed for this trip" box on blog posts.
 * Zero prices, zero carts, zero discount badges.
 */
export default function EssentialCard({ item, compact = false }) {
  if (!item) return null;

  const photoUrl = item.photos?.[0]?.url || "";
  const logoUrl = item.logoUrl || "";
  const note = item.whyRecommend || item.tagline || item.description || "";
  const bestFor = String(item.bestFor || "").trim();
  const href = item.affiliateUrl || "#";

  const onClick = () => {
    if (item._id) trackPartnerClick(item._id);
  };

  return (
    <article className={`te-card${compact ? " te-card--compact" : ""}`}>
      <a
        href={href}
        target="_blank"
        rel="sponsored nofollow noopener"
        onClick={onClick}
        className="te-card-media"
        tabIndex={-1}
        aria-hidden="true"
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="te-card-img"
          />
        ) : logoUrl ? (
          <div className="te-card-fallback te-card-fallback--logo">
            <img
              src={logoUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="te-card-logo"
            />
          </div>
        ) : (
          <div className="te-card-fallback">
            <span>{monogram(item.name)}</span>
          </div>
        )}
      </a>

      <div className="te-card-body">
        <div className="te-card-top">
          <h3 className="te-card-title">{item.name}</h3>
          {bestFor && <span className="te-card-tag">{bestFor}</span>}
        </div>

        {note && <p className="te-card-note">{note}</p>}

        <a
          href={href}
          target="_blank"
          rel="sponsored nofollow noopener"
          onClick={onClick}
          className="te-card-link"
        >
          <span>Check it out</span>
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </article>
  );
}
