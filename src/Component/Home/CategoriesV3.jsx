"use client";

/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useGetAllCategoriesQuery } from "../../services/categoriesApis";
import { useGetTripsQuery } from "../../services/TripApis";
import { CategoryCardSkeleton } from "../../SmallComponents/Skeletons";
import { matchTemplate, DEFAULT_CATEGORIES } from "./categoryCards";

// Canonical category slug (lowercase hyphen) so links go straight to
// /trips/<slug> instead of the raw, space-encoded display name.
const slugify = (str) =>
  String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// A trip's categories can be nested/double-encoded, e.g. ['["INDIA"]'].
// Flatten recursively and strip stray brackets/quotes to plain names.
const parseCats = (s) => {
  const out = [];
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v !== "string") return;
    const str = v.trim();
    if (/^\[.*\]$/.test(str)) {
      try { return walk(JSON.parse(str)); } catch { /* fall through */ }
    }
    out.push(str.replace(/[[\]"]/g, "").trim());
  };
  walk(s);
  return out.filter(Boolean);
};
const inCategory = (trip, catName) =>
  parseCats(trip?.categories).some((c) => (c || "").toLowerCase().trim() === (catName || "").toLowerCase().trim());

const ChevSvg = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

const CategoriesV3 = ({ sectionTitle, sectionSubtitle, showViewAll = true, carousel = false, initialCategories = [], initialTrips = [] }) => {
  const navigate = useNavigate();
  const { data, isLoading: catLoading } = useGetAllCategoriesQuery();
  const { data: tripData } = useGetTripsQuery();

  const cats = useMemo(() => {
    if (Array.isArray(data?.data) && data.data.length > 0) return data.data;
    if (Array.isArray(initialCategories) && initialCategories.length > 0) return initialCategories;
    return DEFAULT_CATEGORIES;
  }, [data, initialCategories]);

  const trips = useMemo(() => {
    if (Array.isArray(tripData?.data) && tripData.data.length > 0) return tripData.data;
    if (Array.isArray(initialTrips) && initialTrips.length > 0) return initialTrips;
    return [];
  }, [tripData, initialTrips]);

  const isLoading = catLoading && !data?.data?.length && !initialCategories.length;

  // Headline kept exactly as before; DB-overridable via props (managed in admin later).
  const title = sectionTitle || "Choose Your Adventure";
  const subtitle = sectionSubtitle || "From high-altitude treks to slow cultural immersions, find the experience, and the host, that fits you.";

  // count of trips + min price per category (used for the chip / "From ₹" / coming-soon).
  const stats = useMemo(() => {
    const m = {};
    cats.forEach((c) => {
      const name = c?.Category;
      const inCat = trips.filter((t) => inCategory(t, name));
      const prices = inCat
        .map((t) => parseInt(t?.price || t?.strikePrice || 0, 10))
        .filter((n) => Number.isFinite(n) && n > 0);
      const fallbackPrice = parseInt(c?.Starting_From || 0, 10) || 0;
      m[name] = {
        count: inCat.length,
        from: prices.length ? Math.min(...prices) : fallbackPrice,
      };
    });
    return m;
  }, [cats, trips]);

  const go = (item) => navigate(`/trips/${slugify(item?.Category)}`, { state: { item } });

  // Horizontal arrow-controlled carousel (homepage) — stays aligned inside .wrap
  // with exact complete cards on desktop (3) and tablet (2), clear peek on phone.
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncArrows = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    if (!carousel) return undefined;
    syncArrows();
    window.addEventListener("resize", syncArrows, { passive: true });
    return () => window.removeEventListener("resize", syncArrows);
  }, [carousel, cats.length]);

  const scrollByCard = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector(".cat-card");
    const step = card ? card.getBoundingClientRect().width + 22 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const renderCard = (item, i) => {
    const tpl = matchTemplate(item?.Category);
    const { count = 0, from = 0 } = stats[item?.Category] || {};
    const empty = count <= 0;
    return (
      <div
        className={`cat-card${empty ? " is-empty" : ""}`}
        key={item?._id || i}
        onClick={() => go(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && go(item)}
      >
        <div className="cat-illus" style={{ background: tpl.gradient }}>
          {!empty && (
          <span className="cat-count">
            {count === 1 ? (
              // A lone trip signals a thin marketplace — show "New" instead of "1 trip".
              <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>New</>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                {count} trips
              </>
            )}
          </span>
          )}
          {!empty && from > 0 && (
            <span className="cat-price-tag">
              <span className="cat-price-from">From</span>
              <span className="cat-price-val">₹{from.toLocaleString("en-IN")}<sup className="price-star">*</sup></span>
            </span>
          )}
          {item?.Banner_Image ? (
            <img className="cat-photo" src={item.Banner_Image} alt={`${item?.Category || "Category"} trips`} loading="lazy" decoding="async" />
          ) : (
            <span dangerouslySetInnerHTML={{ __html: tpl.scene }} style={{ display: "contents" }} />
          )}
        </div>
        <div className="cat-body">
          <div className="cat-name">{tpl.name || item?.Category}</div>
          <p className="cat-desc">{tpl.desc}</p>
          <div className="cat-foot">
            <div className="cat-tags">
              {tpl.tags.map((t) => <span className="cat-tag" key={t}>{t}</span>)}
            </div>
            <span className="cat-explore">Explore <ChevSvg /></span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="section" style={{ background: "var(--orange-tint)", paddingTop: 72, paddingBottom: 72 }}>
      <div className="wrap">
        <div className="sec-head" style={{ marginBottom: 36 }}>
          <div>
            <div className="section-label"><span className="section-label-bar" />Browse by type</div>
            <h2 className="section-h">{title}</h2>
            <p className="section-sub" style={{ marginTop: 8 }}>{subtitle}</p>
          </div>
          {showViewAll && (
            <button className="btn btn-ghost btn-md" onClick={() => navigate("/experiences")}>
              View All <ArrowForwardIcon sx={{ fontSize: 15 }} />
            </button>
          )}
        </div>

        {isLoading ? (
          <CategoryCardSkeleton count={6} />
        ) : carousel ? (
          // Homepage only: full-content-width carousel with Prev/Next arrows,
          // showing exact complete cards on desktop/tablet and a clean peek on phone.
          <div className="cats-carousel-shell">
            {cats.length > 1 && (
              <>
                <button
                  type="button"
                  className="cats-arrow cats-arrow--prev"
                  onClick={() => scrollByCard(-1)}
                  disabled={!canPrev}
                  aria-label="Previous categories"
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  className="cats-arrow cats-arrow--next"
                  onClick={() => scrollByCard(1)}
                  disabled={!canNext}
                  aria-label="Next categories"
                >
                  <ChevronRightIcon />
                </button>
              </>
            )}
            <div
              className="cats-carousel-track"
              ref={trackRef}
              onScroll={syncArrows}
              role="group"
              aria-label="Browse experiences by category"
            >
              {cats.map((item, i) => renderCard(item, i))}
            </div>
          </div>
        ) : (
          // Every other page (Experiences etc.): the original static grid.
          <div className="cats-grid">
            {cats.map((item, i) => renderCard(item, i))}
          </div>
        )}
        {!isLoading && cats.length > 0 && <p className="price-note"><sup className="price-star">*</sup>Starting price per person</p>}
      </div>
    </section>
  );
};

export default CategoriesV3;
