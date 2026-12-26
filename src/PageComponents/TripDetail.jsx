"use client";

/**
 * TripDetail.jsx — Trip Detail page (new "ticket/host-led" design).
 * Route: /trips/:slug   (Book Now -> /payment  with { paymentDetail: raw })
 * Reuses existing APIs (useGetTripsQuery, useGetAllReviewsQuery). Booking,
 * auth and payment flow are unchanged. Optional trip fields (difficulty,
 * bestSeason, groupSize, faqs, importantInfo, termsNotes) render only when set.
 */
/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGetTripsQuery } from "../services/TripApis";
import { useGetUserReviewsByTripIdQuery } from "../services";
import LoginModal from "../Modals/LoginModal";
import VisaHelpModal from "../Modals/VisaHelpModal";
import Footer from "../Component/Footer";
import { useApprovalCta, RequestToJoinModal } from "../SmallComponents/ApprovalBooking";
import { trackFunnel, tripParams, FUNNEL_EVENTS } from "../utils/funnelEvents";
import { setActiveTrip, clearActiveTrip } from "../utils/activeTripStore";
import { isCustomized } from "../utils/tripVisibility";

// Brand tokens — consistent with the rest of the site.
const ACCENT = "var(--brand-600)";
const ACCENT_TEXT = "var(--brand-text)";
const DISPLAY = "'Playfair Display','Playfair',serif";
const BODY = "'Inter',sans-serif";

// ─── data helpers ─────────────────────────────────────────────
const toNum = (v) => { const n = Number(v); return Number.isNaN(n) ? 0 : n; };
const inr = (n) => Math.round(Number(n) || 0).toLocaleString("en-IN");
const avg = (r) => {
  if (Array.isArray(r) && r.length) { const n = r.map(Number).filter((x) => !Number.isNaN(x)); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0; }
  const x = Number(r); return Number.isNaN(x) ? 0 : x;
};
const splitList = (s) => {
  if (!s) return [];
  if (Array.isArray(s)) return s.filter(Boolean);
  return `${s}`.replace(/<[^>]+>/g, "\n").split(/\r?\n|;/).map((x) => x.trim()).filter(Boolean);
};
// Free-text notes (Important information, Terms & notes) -> one block per line:
// "1. ..." keeps its number, a short line with no closing punctuation is a
// sub-heading, everything else is a bullet. Text is never changed, only laid out.
const splitNotes = (s) => {
  if (!s) return [];
  return `${s}`
    .replace(/<\s*(br|\/p|\/li|\/div|\/h[1-6])\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((line) => {
      const num = line.match(/^(\d{1,2})[.)]\s+(.+)$/);
      if (num) return { type: "num", n: num[1], text: num[2] };
      const bullet = line.match(/^[-•*–]\s+(.+)$/);
      if (bullet) return { type: "item", text: bullet[1] };
      if (line.length <= 60 && !/[.:;!?,)]$/.test(line)) return { type: "head", text: line };
      return { type: "item", text: line };
    });
};
const parseArr = (v) => { try { const p = typeof v === "string" ? JSON.parse(v) : v; return Array.isArray(p) ? p : []; } catch { return []; } };
const parseCats = (c) => (Array.isArray(c) ? c : []).flatMap((x) => { try { const p = JSON.parse(x); return Array.isArray(p) ? p : [x]; } catch { return [x]; } });
const parseItinerary = (item) => {
  for (const k of ["addDays", "itinerary", "addsection"]) {
    const arr = parseArr(item?.[k]);
    if (arr.length && (arr[0]?.title || arr[0]?.heading || arr[0]?.day || arr[0]?.description)) {
      return arr.map((d, i) => ({
        title: d?.title || d?.heading || d?.day || `Day ${i + 1}`,
        desc: d?.description || d?.desc || d?.details || "",
        tags: Array.isArray(d?.tags) ? d.tags.filter(Boolean) : [],
      }));
    }
  }
  return [];
};

const STAR_STR = (n) => { const f = Math.round(n); return "★★★★★".slice(0, f) + "☆☆☆☆☆".slice(0, 5 - f); };

const formatHostYears = (rawExp, foundedYear) => {
  const exp = String(rawExp ?? "").trim();
  if (exp) {
    if (/\byr(s)?\b|\byear(s)?\b/i.test(exp)) return exp;
    const n = parseInt(exp, 10);
    if (Number.isFinite(n) && String(n) === exp) return `${n} ${n === 1 ? "yr" : "yrs"}`;
    return `${exp} yrs`;
  }
  if (foundedYear) {
    const yrs = Math.max(1, new Date().getFullYear() - parseInt(foundedYear, 10));
    if (Number.isFinite(yrs)) return `${yrs} ${yrs === 1 ? "yr" : "yrs"}`;
  }
  return "";
};

const fmtBatchDate = (d) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const parseUpcomingBatches = (raw) => {
  if (!raw) return [];
  const starts = parseArr(raw.selectDate);
  const ends = parseArr(raw.endSelectDate);
  const avail = Array.isArray(raw.batchAvailability) ? raw.batchAvailability : [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return starts
    .map((s, i) => {
      const start = s?.BatchDate ? new Date(s.BatchDate) : null;
      if (!start || Number.isNaN(start.getTime()) || start < today) return null;
      const endRaw = ends[i]?.EndBatchDate ? new Date(ends[i].EndBatchDate) : null;
      const validEnd = endRaw && !Number.isNaN(endRaw.getTime()) && endRaw >= start ? endRaw : null;
      const slot = avail.find((a) => Number(a?.batchIndex) === i) || avail[i] || null;
      const label = validEnd
        ? `${start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${fmtBatchDate(validEnd)}`
        : fmtBatchDate(start);
      let status = "";
      if (slot?.soldOut) status = "Sold out";
      else if (slot?.label) status = slot.label;
      else if (Number.isFinite(slot?.remaining) && slot.remaining > 0 && slot.remaining <= 5) {
        status = `${slot.remaining} ${slot.remaining === 1 ? "seat" : "seats"} left`;
      }
      return { key: `${s.BatchDate}-${i}`, startTs: start.getTime(), label, status, soldOut: !!slot?.soldOut };
    })
    .filter(Boolean)
    .sort((a, b) => a.startTs - b.startTs);
};

const mapTrip = (raw, allReviews) => {
  if (!raw) return null;
  const host = raw.host && typeof raw.host === "object" ? raw.host : null;

  // Trip-ONLY reviews (UserReviews filtered by this trip's _id server-side).
  // Empty -> honest "No reviews yet" state; never substitute unrelated reviews.
  const all = Array.isArray(allReviews) ? allReviews : [];
  const reviews = all.slice(0, 6).map((r) => ({
    initial: (r?.name || "T").trim().charAt(0).toUpperCase(),
    name: r?.name || "Traveller",
    date: r?.date
      ? new Date(r.date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
      : (r?.location || ""),
    stars: STAR_STR(Number(r?.rating) || 5),
    text: r?.review || "",
  })).filter((r) => r.text);
  // Count + average reflect EXACTLY this trip's eligible reviews.
  const reviewCount = all.length;
  const ratingNum = all.length
    ? Number((all.reduce((s, r) => s + (Number(r?.rating) || 0), 0) / all.length).toFixed(1))
    : 0;

  const ratingBars = [5, 4, 3, 2, 1].map((s) => {
    const c = reviews.filter((rv) => rv.stars.startsWith("★★★★★".slice(0, s)) && rv.stars.charAt(s) !== "★").length;
    const pct = reviews.length ? Math.round((c / reviews.length) * 100) : 0;
    return { stars: s, pct: `${pct}%` };
  });

  const days = toNum(raw.days);
  const nights = toNum(raw.nights);
  const duration = nights && days ? `${nights}N · ${days}D` : days ? `${days}D` : "";

  // Facts — only those with a value are shown.
  const facts = [
    raw.difficulty && { label: "Difficulty", value: raw.difficulty, key: "diff" },
    raw.groupSize && { label: "Group size", value: raw.groupSize, key: "group" },
    days && { label: "Duration", value: `${days} days`, key: "dur" },
    raw.bestSeason && { label: "Best season", value: raw.bestSeason, key: "season" },
  ].filter(Boolean);

  // Good-to-know accordion groups — only non-empty groups render.
  const thingsToCarry = splitList(raw.ThingsToCarry);
  const cancellation = splitList(raw.Cancellation);
  const faqs = (Array.isArray(raw.faqs) ? raw.faqs : []).filter((f) => f?.q && f?.a);
  const infoGroups = [
    thingsToCarry.length && { title: "Things to carry", kind: "list", items: thingsToCarry, open: true },
    cancellation.length && { title: "Cancellation policy", kind: "list", items: cancellation },
    raw.importantInfo && { title: "Important information", kind: "notes", blocks: splitNotes(raw.importantInfo) },
    raw.termsNotes && { title: "Terms & notes", kind: "notes", blocks: splitNotes(raw.termsNotes) },
    faqs.length && { title: "Frequently asked", kind: "faq", faqs },
  ].filter(Boolean);

  const images = (Array.isArray(raw.gallaryImages) && raw.gallaryImages.length
    ? raw.gallaryImages
    : [raw.bannerImage, raw.cardImage]).filter(Boolean);

  const hostYears = formatHostYears(host?.experience, host?.foundedYear);
  const upcomingBatches = parseUpcomingBatches(raw);
  const customized = isCustomized(raw);

  return {
    id: raw._id,
    slug: raw.seoSlug || raw._id,
    title: raw.title || "Experience",
    subTitle: raw.subTitle || "",
    location: raw.location || "",
    duration,
    rating: ratingNum ? ratingNum.toFixed(1) : "",
    reviewCount,
    hasReviews: reviews.length > 0,
    photoCount: images.length,
    images,
    trending: !!raw.Trending,
    price: inr(raw.price),
    firstBookingPrice: toNum(raw.firstBookingPrice),
    // Per-trip balance-due window; 0/invalid → default (15) applied downstream.
    balanceDueDays: toNum(raw.balanceDueDays),
    // Partial enabled: admin flag on (legacy = derive from a positive amount).
    partialEnabled: raw.partialPaymentEnabled !== false && toNum(raw.firstBookingPrice) > 0,
    strikePrice: inr(raw.strikePrice),
    hasStrike: toNum(raw.strikePrice) > toNum(raw.price) && toNum(raw.strikePrice) > 0,
    off: toNum(raw.tripOff),
    hasOff: toNum(raw.tripOff) > 0,
    showTaxes: Boolean(raw.showTaxes),
    visaHelpEnabled: Boolean(raw.visaHelpEnabled),
    overview: raw.overview || "",
    categories: parseCats(raw.categories).map((label) => ({ label })),
    highlights: splitList(raw.highlights).map((label) => ({ label })),
    facts,
    itinerary: parseItinerary(raw),
    inclusions: splitList(raw.Inclusion).map((label) => ({ label })),
    exclusions: splitList(raw.Exclusion).map((label) => ({ label })),
    reviews,
    ratingBars,
    infoGroups,
    upcomingBatches,
    customized,
    host: host && {
      id: host._id,
      name: host.hostTitle || host.hostName || "Verified Host",
      initial: (host.hostTitle || host.hostName || "H").trim().charAt(0).toUpperCase(),
      bio: host.hostOverview || host.shortBio || "",
      tripsHosted: host.tripsHosted ?? 0,
      years: hostYears,
      verified: !!host.isVerified,
      languages: (Array.isArray(host.languages) ? host.languages : []).filter(Boolean).map((label) => ({ label })),
      regions: (Array.isArray(host.regionsHosted) ? host.regionsHosted : []).filter(Boolean).map((label) => ({ label })),
    },
  };
};

const TD_CSS = `
  .td-page { font-family: ${BODY}; background: var(--surface-soft); min-height: 100vh; text-align: left; }
  .td-tab { transition: color .15s ease, border-color .15s ease; cursor: pointer; border: none; background: transparent; }
  .td-cta { transition: transform .18s ease, box-shadow .18s ease, background .18s ease; }
  .td-cta:hover { transform: translateY(-2px); box-shadow: 0 14px 30px rgba(205,72,42,.32); background: var(--brand-700); }
  .td-ghost { transition: background .16s ease, border-color .16s ease; }
  .td-ghost:hover { background: var(--surface-soft); border-color: ${ACCENT}; }
  .td-thumb { transition: transform .4s ease; }
  .td-thumb:hover { transform: scale(1.05); }
  details.td-acc > summary { list-style: none; cursor: pointer; }
  details.td-acc > summary::-webkit-details-marker { display: none; }
  details.td-acc[open] .td-acc-ic { transform: rotate(45deg); }
  .td-sec { scroll-margin-top: 152px; }
  .td-tabs-scroll { scrollbar-width: none; -ms-overflow-style: none; }
  .td-tabs-scroll::-webkit-scrollbar { display: none; }
  .td-hero { display: grid; grid-template-columns: 1fr; grid-template-rows: auto; gap: 8px; height: auto; }
  .td-grid { display: grid; grid-template-columns: 1fr; gap: clamp(24px,3.5vw,48px); align-items: start; }
  .td-side { position: static; }
  @media (min-width: 1040px) {
    .td-grid { grid-template-columns: minmax(0,1fr) 388px; }
    .td-hero { grid-template-columns: 2fr 1fr 1fr; grid-template-rows: 1fr 1fr; height: 460px; }
    .td-hero-a { grid-row: 1 / 3; }
    .td-side { position: sticky; top: 80px; }
    .td-mcta { display: none !important; }
  }
  @media (max-width: 1039px) {
    .td-hero-hide { display: none !important; }
    .td-footer-wrap { padding-bottom: 88px; background: var(--surface-dark); }
  }
  .td-footer-wrap { margin-top: clamp(40px,6vw,72px); }
`;

const Ic = ({ paths, w = 17, fill }) => (
  <svg width={w} height={w} viewBox="0 0 24 24" fill={fill || "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {paths.map((d, i) => <path key={i} d={d} />)}
  </svg>
);
const FACT_ICONS = {
  diff: ["M3 20h18", "M5 20V10l4-3 4 4 6-5v14"],
  group: ["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M23 21v-2a4 4 0 0 0-3-3.87"],
  dur: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z", "M12 7v5l3 2"],
  season: ["M8 2v4M16 2v4M3 9h18", "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"],
};
const HERO_GRADS = [
  "linear-gradient(135deg,#5a4a3a,#33281d)", "linear-gradient(135deg,#6f6a63,#403c38)",
  "linear-gradient(135deg,#5c3a1a,#a8703a)", "linear-gradient(135deg,#1a3a5c,#3a6ca8)",
  "linear-gradient(135deg,#3a2c1a,#7a5c3a)",
];

const TABS = [
  ["td-overview", "Overview"], ["td-host", "Host"], ["td-itinerary", "Itinerary"],
  ["td-inclusions", "Inclusions"], ["td-reviews", "Reviews"], ["td-info", "Good to know"],
];

export default function TripDetail({ initialRaw, initialReviews }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { userDbData } = useSelector((s) => s.global);
  // Always refresh trips on mount so admin bookingMode changes take effect
  // immediately instead of staying stuck on the SSR-cached `initialRaw`.
  const { data: tripsRes } = useGetTripsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [active, setActive] = useState("Overview");
  const [itineraryOpen, setItineraryOpen] = useState(false);
  const [openL, setOpenL] = useState(false);
  const [visaOpen, setVisaOpen] = useState(false);
  const [lbIndex, setLbIndex] = useState(null); // gallery lightbox: null = closed
  const rootRef = useRef(null);

  const raw = useMemo(() => {
    const list = Array.isArray(tripsRes?.data) ? tripsRes.data : [];
    const targetId = initialRaw?._id;
    const fresh =
      (targetId && list.find((t) => String(t._id) === String(targetId))) ||
      list.find((t) => t.seoSlug === slug) ||
      list.find((t) => t._id === slug);
    return fresh || initialRaw || null;
  }, [tripsRes, slug, initialRaw]);

  // Reviews for THIS trip only, by stable _id (never the global review list).
  const tripId = initialRaw?._id || raw?._id;
  const { data: revRes } = useGetUserReviewsByTripIdQuery(tripId, {
    skip: !tripId || !!initialReviews,
  });

  const trip = useMemo(() => {
    const reviews = initialReviews || revRes?.data;
    return mapTrip(raw, reviews);
  }, [raw, revRes, initialReviews]);

  useEffect(() => {
    if (!trip) return undefined;
    const onScroll = () => {
      const root = rootRef.current;
      if (!root) return;
      let cur = active;
      TABS.forEach(([id, label]) => {
        const el = root.querySelector(`#${id}`);
        if (el && el.getBoundingClientRect().top <= 150) cur = label;
      });
      setActive((prev) => (cur !== prev ? cur : prev));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip?.id]);

  // Share current trip title with Nomi WhatsApp button and Navbar's EnquirNow modal.
  useEffect(() => {
    if (trip?.title) setActiveTrip({ title: trip.title, slug: trip.slug });
    return () => clearActiveTrip();
  }, [trip?.title, trip?.slug]);

  // Booking funnel, step 1: one experience_view per trip per page visit.
  const viewedTripRef = useRef(null);
  useEffect(() => {
    const id = raw?._id;
    if (!id || viewedTripRef.current === String(id)) return;
    viewedTripRef.current = String(id);
    trackFunnel(FUNNEL_EVENTS.EXPERIENCE_VIEW, tripParams(raw));
  }, [raw]);

  // Gallery lightbox: keyboard nav + lock body scroll while open.
  useEffect(() => {
    if (lbIndex === null) return undefined;
    const imgs = trip?.images || [];
    const onKey = (e) => {
      if (e.key === "Escape") setLbIndex(null);
      else if (e.key === "ArrowRight") setLbIndex((x) => (x + 1) % imgs.length);
      else if (e.key === "ArrowLeft") setLbIndex((x) => (x - 1 + imgs.length) % imgs.length);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prevOverflow; };
  }, [lbIndex, trip?.images]);

  // Host-approval CTA (no-op for instant trips). Must run before the early
  // returns below to keep hook order stable.
  const cta = useApprovalCta({
    trip: raw,
    isLoggedIn: !!userDbData,
    onBookNow: () => {
      if (!userDbData) { setOpenL(true); return; }
      navigate("/payment", { state: { paymentDetail: raw } });
    },
    onRequireLogin: () => setOpenL(true),
  });

  if (tripsRes && !raw) return <div style={{ minHeight: "60vh", display: "grid", placeItems: "center", color: "var(--ink-600)" }}>Trip not found.</div>;
  if (!trip) return <div style={{ minHeight: "60vh", display: "grid", placeItems: "center", color: "var(--ink-600)" }}>Loading…</div>;

  const goTo = (id, label) => () => {
    setActive(label);
    const el = rootRef.current?.querySelector(`#${id}`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 118, behavior: "smooth" });
  };

  const goHost = () => {
    const target = trip.host?.seoSlug || trip.host?.id || trip.host?._id;
    if (target) {
      navigate(`/hosts/${target}`);
      window.scrollTo(0, 0);
    }
  };

  const fullItinerary = trip.itinerary;
  const itineraryMore = fullItinerary.length > 4;
  const itinerary = (itineraryOpen ? fullItinerary : fullItinerary.slice(0, 4))
    .map((d, i) => ({ ...d, num: String(i + 1).padStart(2, "0") }));

  const sectionH2 = { margin: "0 0 16px", fontFamily: DISPLAY, fontWeight: 700, fontSize: "clamp(22px,2.6vw,27px)", letterSpacing: "-.01em", color: "var(--ink-900)" };
  const card = { background: "var(--surface-card)", border: "1px solid var(--ink-200)", borderRadius: "16px" };

  return (
    <div className="td-page" ref={rootRef}>
      {/* Title / description / canonical / structured data are emitted
          server-side by trips/[...slug]/page.tsx (generateMetadata + JSON-LD).
          A client <Helmet> here previously produced a duplicate <title> and a
          conflicting canonical, so it was removed. */}
      <style>{TD_CSS}</style>
      <LoginModal openL={openL} setOpenL={setOpenL} />

      {/* STICKY TOP BREADCRUMB HEADER */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "var(--surface-card)",
          borderBottom: "1px solid var(--ink-200)",
          width: "100%",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "clamp(12px, 1.5vw, 16px) clamp(16px, 4vw, 48px)",
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}
        >
          <button
            type="button"
            className="td-ghost"
            aria-label="Back"
            onClick={() => navigate(-1)}
            style={{
              width: 36,
              height: 36,
              flex: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid var(--ink-200)",
              background: "var(--surface-card)",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "16px",
              color: "var(--ink-900)",
            }}
          >
            ←
          </button>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              font: `500 13px/1 ${BODY}`,
              color: "#9A9080",
              minWidth: 0,
              overflow: "hidden",
            }}
          >
            <span style={{ cursor: "pointer" }} onClick={() => navigate("/")}>
              Home
            </span>
            <span>›</span>
            <span style={{ cursor: "pointer" }} onClick={() => navigate("/experiences")}>
              Experiences
            </span>
            <span>›</span>
            <span
              style={{
                color: "var(--ink-900)",
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {trip.title}
            </span>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "clamp(18px,2.5vw,32px) clamp(16px,4vw,48px) 0" }}>
        {/* HERO GALLERY */}
        <div className="td-hero" style={{ borderRadius: "22px", overflow: "hidden", marginBottom: "26px", position: "relative" }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} onClick={() => trip.images[i] && setLbIndex(i)} className={i === 0 ? "td-hero-a" : "td-hero-hide td-thumb"} style={{ position: "relative", overflow: "hidden", minHeight: i === 0 ? 250 : undefined, background: HERO_GRADS[i], cursor: trip.images[i] ? "pointer" : "default" }}>
              {trip.images[i] && <img src={trip.images[i]} alt={i === 0 ? trip.title : `${trip.title} — photo ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} onError={(e) => { e.currentTarget.style.display = "none"; }} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
          ))}
          {trip.photoCount > 0 && (
            <button type="button" onClick={() => setLbIndex(0)} className="td-ghost" style={{ position: "absolute", right: 18, bottom: 18, display: "inline-flex", alignItems: "center", gap: "7px", padding: "9px 15px", background: "var(--surface)", color: "var(--ink-900)", border: "1px solid var(--ink-200)", borderRadius: "10px", font: `600 13px/1 ${BODY}`, cursor: "pointer" }}>All {trip.photoCount} photos</button>
          )}
        </div>

        {/* GRID */}
        <div className="td-grid">
          {/* ===== MAIN ===== */}
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontFamily: DISPLAY, fontWeight: 700, fontSize: "clamp(28px,3.8vw,42px)", lineHeight: 1.06, letterSpacing: "-.02em", color: "var(--ink-900)", textWrap: "balance" }}>{trip.title}</h1>
            <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap", marginTop: "14px" }}>
              {trip.location && <span style={{ display: "flex", alignItems: "center", gap: "6px", font: `500 14.5px/1 ${BODY}`, color: "var(--ink-600)" }}><span style={{ color: ACCENT, display: "flex" }}><Ic w={15} paths={["M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z", "M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"]} /></span>{trip.location}</span>}
              {trip.duration && <span style={{ display: "flex", alignItems: "center", gap: "6px", font: `500 14.5px/1 ${BODY}`, color: "var(--ink-600)" }}><span style={{ color: ACCENT, display: "flex" }}><Ic w={15} paths={["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z", "M12 7v5l3 2"]} /></span>{trip.duration}</span>}
              {(trip.upcomingBatches.length > 0 || trip.customized) && (
                <span style={{ display: "flex", alignItems: "center", gap: "6px", font: `500 14.5px/1 ${BODY}`, color: "var(--ink-600)" }}>
                  <span style={{ color: ACCENT, display: "flex" }}><Ic w={15} paths={FACT_ICONS.season} /></span>
                  {trip.upcomingBatches.length > 0 ? trip.upcomingBatches[0].label : "Flexible dates"}
                  {trip.upcomingBatches.length > 1 ? ` (+${trip.upcomingBatches.length - 1})` : ""}
                </span>
              )}
              {trip.hasReviews ? (
                <span style={{ display: "flex", alignItems: "center", gap: "6px", font: `600 14.5px/1 ${BODY}`, color: "var(--ink-900)" }}><span style={{ color: "#E0922F", display: "flex" }}><Ic w={15} fill="#E0922F" paths={["m12 2 3 6.5 7 .6-5.3 4.6 1.6 6.8L12 17l-6.2 3.5 1.6-6.8L2 9.1l7-.6L12 2Z"]} /></span>{trip.rating} <span style={{ color: "#9A9080", fontWeight: 500 }}>({trip.reviewCount} reviews)</span></span>
              ) : (
                <span style={{ display: "flex", alignItems: "center", gap: "6px", font: `600 13.5px/1 ${BODY}`, color: "#9A9080" }}>New experience</span>
              )}
            </div>

            {trip.categories.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "18px" }}>
                {trip.categories.map((c, i) => <span key={i} style={{ padding: "7px 14px", borderRadius: "99px", background: "var(--brand-100)", border: "1px solid var(--ink-200)", color: ACCENT_TEXT, font: `600 13px/1 ${BODY}` }}>{c.label}</span>)}
              </div>
            )}

            {/* quick facts */}
            {trip.facts.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "12px", marginTop: "24px" }}>
                {trip.facts.map((f) => (
                  <div key={f.key} style={{ ...card, padding: "16px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: ACCENT, marginBottom: "9px" }}><Ic paths={FACT_ICONS[f.key]} /></div>
                    <div style={{ font: `400 12px/1 ${BODY}`, color: "#9A9080" }}>{f.label}</div>
                    <div style={{ marginTop: "4px", font: `700 15px/1.25 ${BODY}`, color: "var(--ink-900)" }}>{f.value}</div>
                  </div>
                ))}
              </div>
            )}

            {/* STICKY TABS */}
            <div style={{ position: "sticky", top: 64, zIndex: 20, background: "var(--surface-soft)", paddingTop: "16px", marginTop: "30px" }}>
              <div className="td-tabs-scroll" style={{ display: "flex", gap: "28px", borderBottom: "1px solid var(--ink-200)", overflowX: "auto" }}>
                {TABS.filter(([id]) => id !== "td-reviews" || trip.hasReviews).map(([id, label]) => (
                  <button key={id} type="button" className="td-tab" onClick={goTo(id, label)} style={{ padding: "14px 2px", font: `600 14px/1 ${BODY}`, color: active === label ? ACCENT_TEXT : "var(--ink-500)", borderBottom: `2px solid ${active === label ? ACCENT : "transparent"}`, whiteSpace: "nowrap" }}>{label}</button>
                ))}
              </div>
            </div>

            {/* OVERVIEW */}
            <section id="td-overview" className="td-sec" style={{ marginTop: "34px" }}>
              <h2 style={{ ...sectionH2, marginBottom: "18px" }}>About this experience</h2>
              <div style={{ ...card, padding: "clamp(20px,2.4vw,28px)" }}>
                <p style={{ margin: 0, font: `400 16px/1.75 ${BODY}`, color: "var(--ink-800)", whiteSpace: "pre-line" }}>{trip.overview || "Details coming soon."}</p>
                {trip.highlights.length > 0 && (
                  <>
                    <div style={{ font: `700 12px/1 ${BODY}`, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink-400)", margin: "24px 0 14px", paddingTop: "20px", borderTop: "1px solid var(--ink-200)" }}>Highlights</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "12px" }}>
                      {trip.highlights.map((h, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "11px", font: `400 15px/1.55 ${BODY}`, color: "var(--ink-800)" }}>
                          <span style={{ flex: "none", width: 22, height: 22, marginTop: 1, borderRadius: "7px", background: "var(--brand-50)", color: ACCENT_TEXT, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic w={13} paths={["M20 6 9 17l-5-5"]} /></span>
                          <span>{h.label}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>

            {/* HOST */}
            {trip.host && (
              <section id="td-host" className="td-sec" style={{ marginTop: "40px", background: "var(--tdhost-bg)", border: "1px solid var(--tdhost-border)", borderRadius: "22px", padding: "clamp(24px,3vw,34px)", color: "var(--tdhost-name)", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", right: -50, top: -50, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle,rgba(233,98,47,.22),transparent 66%)" }} />
                <div style={{ position: "relative" }}>
                  <div style={{ font: `700 12px/1 ${BODY}`, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--tdhost-eyebrow)", marginBottom: "18px" }}>Meet your host</div>
                  <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
                    <div style={{ position: "relative", flex: "none" }}>
                      <div style={{ width: 80, height: 80, borderRadius: "18px", background: `linear-gradient(150deg,#E9622F,${ACCENT})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: "33px", color: "#FFF6EF" }}>{trip.host.initial}</div>
                      {trip.host.verified && <span style={{ position: "absolute", right: -8, bottom: -8, width: 30, height: 30, borderRadius: "50%", background: "var(--success)", border: "3px solid var(--tdhost-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><Ic w={15} paths={["M20 6 9 17l-5-5"]} /></span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 240 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: "24px", letterSpacing: "-.01em", color: "var(--tdhost-name)" }}>{trip.host.name}</span>
                        {trip.host.verified && <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "5px 10px", borderRadius: "99px", background: "var(--tdhost-badge-bg)", border: "1px solid var(--tdhost-badge-border)", color: "var(--tdhost-badge-color)", font: `700 10px/1 ${BODY}`, letterSpacing: ".04em", textTransform: "uppercase" }}>Verified host</span>}
                      </div>
                      <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", marginTop: "10px" }}>
                        <span style={{ font: `600 13px/1 ${BODY}`, color: "var(--tdhost-stat)" }}>{trip.host.tripsHosted} <span style={{ color: "var(--tdhost-stat-muted)", fontWeight: 400 }}>trips hosted</span></span>
                        {trip.host.years && <span style={{ font: `600 13px/1 ${BODY}`, color: "var(--tdhost-stat)" }}>{trip.host.years} <span style={{ color: "var(--tdhost-stat-muted)", fontWeight: 400 }}>hosting</span></span>}
                      </div>
                    </div>
                  </div>
                  {trip.host.bio && <p style={{ margin: "18px 0 0", font: `400 15px/1.7 ${BODY}`, color: "var(--tdhost-bio)", maxWidth: "68ch" }}>{trip.host.bio}</p>}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", marginTop: "20px" }}>
                    {trip.host.languages.length > 0 && (
                      <div>
                        <div style={{ font: `700 11px/1 ${BODY}`, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--tdhost-stat-muted)", marginBottom: "8px" }}>Speaks</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>{trip.host.languages.map((l, i) => <span key={i} style={{ padding: "5px 11px", borderRadius: "99px", background: "var(--tdhost-chip-bg)", border: "1px solid var(--tdhost-chip-border)", font: `600 12px/1 ${BODY}`, color: "var(--tdhost-chip-color)" }}>{l.label}</span>)}</div>
                      </div>
                    )}
                    {trip.host.regions.length > 0 && (
                      <div>
                        <div style={{ font: `700 11px/1 ${BODY}`, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--tdhost-stat-muted)", marginBottom: "8px" }}>Regions</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>{trip.host.regions.map((r, i) => <span key={i} style={{ padding: "5px 11px", borderRadius: "99px", background: "var(--tdhost-chip-bg)", border: "1px solid var(--tdhost-chip-border)", font: `600 12px/1 ${BODY}`, color: "var(--tdhost-chip-color)" }}>{r.label}</span>)}</div>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
                    <button type="button" className="td-cta" onClick={goHost} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 22px", font: `700 14px/1 ${BODY}`, color: "#fff", background: ACCENT, border: "none", borderRadius: "11px", cursor: "pointer" }}>View host profile →</button>
                    <button type="button" onClick={goHost} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 20px", font: `700 14px/1 ${BODY}`, color: "var(--tdhost-sec-color)", background: "var(--tdhost-sec-bg)", border: "1px solid var(--tdhost-sec-border)", borderRadius: "11px", cursor: "pointer" }}>Message host</button>
                  </div>
                </div>
              </section>
            )}

            {/* ITINERARY */}
            {itinerary.length > 0 && (
              <section id="td-itinerary" className="td-sec" style={{ marginTop: "40px" }}>
                <h2 style={{ ...sectionH2, marginBottom: "18px" }}>Day-by-day itinerary</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {itinerary.map((d, i) => (
                    <div key={i} style={{ display: "flex", gap: "16px", background: "var(--surface-card)", border: "1px solid var(--ink-200)", borderRadius: "16px", padding: "20px 22px", boxShadow: "0 1px 2px rgba(60,42,28,.04)" }}>
                      <span style={{ flex: "none", width: 44, height: 44, borderRadius: "12px", background: "var(--brand-50)", color: ACCENT_TEXT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: "16px" }}>{d.num}</span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ font: `700 10.5px/1 ${BODY}`, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--ink-400)", marginBottom: "5px" }}>Day {Number(d.num)}</div>
                        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: "18px", lineHeight: 1.25, color: "var(--ink-900)" }}>{d.title}</div>
                        {d.desc && <p style={{ margin: "8px 0 0", font: `400 14.5px/1.7 ${BODY}`, color: "var(--ink-700)", whiteSpace: "pre-line" }}>{d.desc}</p>}
                        {d.tags.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "12px" }}>{d.tags.map((t, j) => <span key={j} style={{ padding: "4px 10px", borderRadius: "99px", background: "var(--brand-100)", border: "1px solid var(--ink-200)", font: `600 11px/1 ${BODY}`, color: ACCENT_TEXT }}>{typeof t === "string" ? t : t.label}</span>)}</div>}
                      </div>
                    </div>
                  ))}
                </div>
                {itineraryMore && (
                  <button type="button" onClick={() => setItineraryOpen((v) => !v)} className="td-ghost" style={{ marginTop: "6px", display: "inline-flex", alignItems: "center", gap: "8px", padding: "11px 20px", border: "1px solid var(--ink-200)", background: "var(--surface-card)", borderRadius: "11px", font: `600 13.5px/1 ${BODY}`, color: "var(--ink-700)", cursor: "pointer" }}>
                    {itineraryOpen ? "Show less" : `Show full ${fullItinerary.length}-day itinerary`}
                  </button>
                )}
              </section>
            )}

            {/* INCLUSIONS / EXCLUSIONS */}
            {(trip.inclusions.length > 0 || trip.exclusions.length > 0) && (
              <section id="td-inclusions" className="td-sec" style={{ marginTop: "40px" }}>
                <h2 style={{ ...sectionH2, marginBottom: "18px" }}>What&apos;s included</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "16px" }}>
                  {trip.inclusions.length > 0 && (
                    <div style={{ ...card, padding: "22px 24px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "9px", marginBottom: "16px" }}><span style={{ color: "var(--success)" }}><Ic w={19} paths={["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "m8 12 3 3 5-6"]} /></span><span style={{ font: `700 15px/1 ${BODY}`, color: "var(--ink-900)" }}>Included</span></div>
                      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
                        {trip.inclusions.map((it, i) => <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "10px", font: `400 14.5px/1.55 ${BODY}`, color: "var(--ink-700)" }}><span style={{ flex: "none", color: "var(--success)", marginTop: 2 }}><Ic w={14} paths={["M20 6 9 17l-5-5"]} /></span><span>{it.label}</span></li>)}
                      </ul>
                    </div>
                  )}
                  {trip.exclusions.length > 0 && (
                    <div style={{ ...card, padding: "22px 24px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "9px", marginBottom: "16px" }}><span style={{ color: "var(--error)" }}><Ic w={19} paths={["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "m15 9-6 6M9 9l6 6"]} /></span><span style={{ font: `700 15px/1 ${BODY}`, color: "var(--ink-900)" }}>Not included</span></div>
                      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
                        {trip.exclusions.map((e, i) => <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "10px", font: `400 14.5px/1.55 ${BODY}`, color: "var(--ink-700)" }}><span style={{ flex: "none", color: "var(--error)", marginTop: 2 }}><Ic w={14} paths={["M18 6 6 18M6 6l12 12"]} /></span><span>{e.label}</span></li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* REVIEWS: hidden entirely until this trip has at least one review */}
            {trip.hasReviews && (
            <section id="td-reviews" className="td-sec" style={{ marginTop: "40px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                <h2 style={{ ...sectionH2, margin: 0 }}>Trip reviews</h2>
                <span style={{ padding: "4px 11px", borderRadius: "99px", background: "var(--brand-100)", border: "1px solid var(--ink-200)", color: ACCENT_TEXT, font: `600 11px/1 ${BODY}` }}>This experience only</span>
              </div>
              {!trip.hasReviews ? (
                <div style={{ marginTop: "14px", textAlign: "center", padding: "44px 24px", background: "var(--surface-card)", border: "1px dashed var(--ink-200)", borderRadius: "16px" }}>
                  <p style={{ margin: "0 0 6px", font: `700 16px/1.4 ${BODY}`, color: "var(--ink-900)" }}>No reviews yet</p>
                  <p style={{ margin: "0 auto", maxWidth: 420, font: `400 14px/1.55 ${BODY}`, color: "var(--ink-500)" }}>This is a new experience. Be one of the first to travel {trip.host ? `with ${trip.host.name}` : "with this host"} and share your story.</p>
                </div>
              ) : (
                <>
                  <p style={{ margin: "0 0 18px", font: `400 13.5px/1.4 ${BODY}`, color: "#9A9080" }}>From travellers who booked this trip — separate from host and brand reviews.</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "26px", alignItems: "center", padding: "22px 26px", background: "var(--brand-100)", border: "1px solid var(--ink-200)", borderRadius: "16px", marginBottom: "20px" }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: "46px", lineHeight: 1, color: "var(--ink-900)" }}>{trip.rating}</div>
                      <div style={{ marginTop: "5px", color: "#E0922F", fontSize: "14px", letterSpacing: "2px" }}>★★★★★</div>
                      <div style={{ marginTop: "4px", font: `500 12px/1 ${BODY}`, color: "var(--ink-500)" }}>{trip.reviewCount} reviews</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: "7px" }}>
                      {trip.ratingBars.map((bar) => (
                        <div key={bar.stars} style={{ display: "flex", alignItems: "center", gap: "10px" }}><span style={{ font: `600 12px/1 ${BODY}`, color: "var(--ink-500)", width: 28 }}>{bar.stars}★</span><span style={{ flex: 1, height: 7, borderRadius: "99px", background: "var(--ink-100)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: bar.pct, background: ACCENT }} /></span></div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: "14px" }}>
                    {trip.reviews.map((rv, i) => (
                      <div key={i} style={{ padding: "18px 20px", border: "1px solid var(--ink-200)", borderRadius: "14px", background: "var(--surface-card)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                          <span style={{ width: 38, height: 38, flex: "none", borderRadius: "50%", background: "var(--brand-50)", color: ACCENT_TEXT, display: "flex", alignItems: "center", justifyContent: "center", font: `700 15px/1 ${BODY}` }}>{rv.initial}</span>
                          <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: `600 14px/1.2 ${BODY}`, color: "var(--ink-900)" }}>{rv.name}</div>{rv.date && <div style={{ font: `400 11.5px/1 ${BODY}`, color: "#9A9080", marginTop: 2 }}>{rv.date}</div>}</div>
                          <span style={{ color: "#E0922F", fontSize: "12px" }}>{rv.stars}</span>
                        </div>
                        <p style={{ margin: "12px 0 0", font: `400 14px/1.65 ${BODY}`, color: "var(--ink-700)" }}>{rv.text}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
            )}

            {/* GOOD TO KNOW */}
            {trip.infoGroups.length > 0 && (
              <section id="td-info" className="td-sec" style={{ marginTop: "40px" }}>
                <h2 style={{ ...sectionH2, marginBottom: "18px" }}>Good to know</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {trip.infoGroups.map((g, i) => (
                    <details key={i} className="td-acc" open={!!g.open} style={{ border: "1px solid var(--ink-200)", borderRadius: "14px", background: "var(--surface-card)", overflow: "hidden" }}>
                      <summary style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px", padding: "17px 20px", fontFamily: DISPLAY, fontWeight: 700, fontSize: "16px", color: "var(--ink-900)" }}>{g.title}<span className="td-acc-ic" style={{ flex: "none", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "var(--brand-50)", color: ACCENT_TEXT, transition: "transform .2s ease", fontSize: "16px" }}>+</span></summary>
                      <div style={{ padding: "0 20px 18px" }}>
                        {g.kind === "list" && (
                          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                            {g.items.map((it, j) => <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: "10px", font: `400 14.5px/1.6 ${BODY}`, color: "var(--ink-700)" }}><span style={{ flex: "none", width: 6, height: 6, marginTop: 8, borderRadius: "50%", background: ACCENT }} /><span>{typeof it === "string" ? it : it.label}</span></li>)}
                          </ul>
                        )}
                        {g.kind === "notes" && (
                          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "10px", maxWidth: "70ch" }}>
                            {g.blocks.map((b, j) => b.type === "head" ? (
                              <li key={j} style={{ margin: j ? "8px 0 0" : 0, font: `600 14.5px/1.4 ${BODY}`, color: "var(--ink-900)" }}>{b.text}</li>
                            ) : (
                              <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: "10px", font: `400 14.5px/1.6 ${BODY}`, color: "var(--ink-700)" }}>
                                {b.type === "num"
                                  ? <span style={{ flex: "none", minWidth: 18, font: `600 13.5px/1.75 ${BODY}`, color: ACCENT_TEXT }}>{b.n}.</span>
                                  : <span style={{ flex: "none", width: 6, height: 6, marginTop: 8, borderRadius: "50%", background: ACCENT }} />}
                                <span>{b.text}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {g.kind === "text" && <p style={{ margin: 0, font: `400 14.5px/1.7 ${BODY}`, color: "var(--ink-700)", whiteSpace: "pre-line", maxWidth: "70ch" }}>{g.text}</p>}
                        {g.kind === "faq" && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                            {g.faqs.map((q, j) => <div key={j}><div style={{ font: `600 14.5px/1.4 ${BODY}`, color: "var(--ink-900)" }}>{q.q}</div><p style={{ margin: "5px 0 0", font: `400 14px/1.6 ${BODY}`, color: "var(--ink-600)", maxWidth: "70ch" }}>{q.a}</p></div>)}
                          </div>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ===== BOOKING SIDEBAR ===== */}
          <aside className="td-side" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ background: "var(--surface-card)", border: "1px solid var(--ink-200)", borderRadius: "18px", overflow: "hidden", boxShadow: "0 12px 30px -16px rgba(34,28,23,.18)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "9px", padding: "11px 22px", background: "var(--brand-100)", borderBottom: "1px solid var(--ink-200)" }}>
                <span style={{ font: `500 12.5px/1.4 ${BODY}`, color: "var(--ink-800)" }}>Pay a little now, adventure a lot — flexible payments at checkout.</span>
              </div>
              <div style={{ padding: "20px 22px 22px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "6px" }}>
                  <span style={{ font: `600 11.5px/1 ${BODY}`, letterSpacing: ".02em", color: "var(--ink-600)" }}>Starting from</span>
                  {trip.hasOff && <span style={{ padding: "4px 10px", borderRadius: "99px", background: "var(--success-tint)", color: "var(--success)", font: `700 10.5px/1 ${BODY}` }}>✦ {trip.off}% OFF</span>}
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: "32px", lineHeight: 1.08, letterSpacing: "-.02em", color: "var(--ink-900)" }}>₹ {trip.price}<sup style={{ fontSize: ".58em", fontWeight: 700, lineHeight: 0, verticalAlign: ".58em", marginLeft: "1px" }}>*</sup></span>
                    {trip.hasStrike && <span style={{ font: `600 13.5px/1 ${BODY}`, color: "var(--ink-400)", textDecoration: "line-through" }}>₹ {trip.strikePrice}</span>}
                    <span style={{ font: `500 12.5px/1 ${BODY}`, color: "var(--ink-600)" }}>/ person</span>
                    {trip.showTaxes && (
                      <span style={{ font: `600 11.5px/1.2 ${BODY}`, color: "var(--ink-700)", background: "var(--surface-soft)", border: "1px solid var(--ink-200)", padding: "3px 8px", borderRadius: "99px", whiteSpace: "nowrap" }}>
                        + 5% GST + 2% TCS
                      </span>
                    )}
                  </div>
                  <p style={{ margin: "6px 0 0", font: `400 11.5px/1.35 ${BODY}`, color: "var(--ink-600)" }}><sup style={{ fontSize: ".75em", lineHeight: 0, verticalAlign: ".35em", marginRight: "2px" }}>*</sup>Starting price per person</p>
                </div>

                {/* Upcoming dates shown before sign-in */}
                {(trip.upcomingBatches.length > 0 || trip.customized) && (
                  <div style={{ margin: "0 0 16px", padding: "12px 14px", borderRadius: "12px", background: "var(--surface-soft)", border: "1px solid var(--ink-200)" }}>
                    <div style={{ font: `700 10.5px/1 ${BODY}`, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink-600)", marginBottom: "9px" }}>
                      Upcoming dates
                    </div>
                    {trip.upcomingBatches.length > 0 ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                        {trip.upcomingBatches.slice(0, 4).map((b) => (
                          <div key={b.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", font: `600 12.5px/1.35 ${BODY}`, color: b.soldOut ? "var(--ink-500)" : "var(--ink-900)" }}>
                            <span style={{ textDecoration: b.soldOut ? "line-through" : "none", minWidth: 0 }}>{b.label}</span>
                            {b.status && (
                              <span style={{ flex: "none", font: `600 10.5px/1 ${BODY}`, padding: "4px 8px", borderRadius: "99px", background: b.soldOut ? "var(--ink-50)" : "var(--success-tint)", color: b.soldOut ? "var(--ink-600)" : "var(--success)", whiteSpace: "nowrap" }}>
                                {b.status}
                              </span>
                            )}
                          </div>
                        ))}
                        {trip.upcomingBatches.length > 4 && (
                          <div style={{ font: `500 11.5px/1.3 ${BODY}`, color: "var(--ink-600)", marginTop: "2px" }}>
                            +{trip.upcomingBatches.length - 4} more dates at checkout
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ font: `600 12.5px/1.35 ${BODY}`, color: "var(--ink-900)" }}>
                        Flexible dates — pick what works for you
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <button type="button" className="td-cta" onClick={cta.onClick} disabled={cta.disabled} style={{ width: "100%", minHeight: "48px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "14px 18px", font: `700 15px/1 ${BODY}`, color: "var(--brand-on)", background: cta.disabled ? "var(--ink-300)" : ACCENT, border: "none", borderRadius: "12px", cursor: cta.disabled ? "default" : "pointer", boxShadow: cta.disabled ? "none" : "0 8px 20px rgba(205,72,42,.26)" }}>{cta.label} {!cta.disabled && <span style={{ fontSize: "16px" }}>→</span>}</button>
                  {trip.visaHelpEnabled && (
                    <button
                      type="button"
                      className="td-ghost"
                      onClick={() => setVisaOpen(true)}
                      style={{ width: "100%", minHeight: "44px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "11px 16px", font: `600 13.5px/1 ${BODY}`, color: "var(--ink-900)", background: "var(--surface)", border: "1.5px solid var(--ink-200)", borderRadius: "12px", cursor: "pointer" }}
                    >
                      Visa help
                    </button>
                  )}
                </div>
                {cta.isApproval && <div style={{ marginTop: "8px", font: `500 11.5px/1.4 ${BODY}`, color: "var(--ink-600)", textAlign: "center" }}>Host-approved trip · no payment to request</div>}
                {trip.partialEnabled && (
                  <p style={{ margin: "12px 0 0", textAlign: "center", font: `600 12px/1.4 ${BODY}`, color: "var(--success)" }}>
                    Book now for ₹ {inr(trip.firstBookingPrice)} — balance due {trip.balanceDueDays > 0 ? trip.balanceDueDays : 15} days before departure
                  </p>
                )}
                <p style={{ margin: "8px 0 0", textAlign: "center", font: `400 11.5px/1.4 ${BODY}`, color: "var(--ink-600)" }}>
                  {trip.upcomingBatches.length > 0 ? "Choose your date when booking" : "Select a batch date on the next step"}
                </p>
              </div>
              <div style={{ padding: "14px 22px", borderTop: "1px solid var(--ink-200)", background: "var(--brand-100)", display: "flex", flexDirection: "column", gap: "9px" }}>
                {["Secure payments · verified host", "Hand-picked, community-first trip", "On-platform host support"].map((t, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", font: `400 12.5px/1.35 ${BODY}`, color: "var(--ink-800)" }}><span style={{ color: "var(--success)", flex: "none", display: "flex" }}><Ic w={15} paths={["M20 6 9 17l-5-5"]} /></span>{t}</div>
                ))}
              </div>
            </div>

            {trip.host && (
              <div style={{ background: "var(--surface-card)", border: "1px solid var(--ink-200)", borderRadius: "18px", padding: "18px 22px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                  <span style={{ width: 42, height: 42, flex: "none", borderRadius: "11px", background: `linear-gradient(150deg,#E9622F,${ACCENT})`, color: "#FFF6EF", display: "flex", alignItems: "center", justifyContent: "center", font: `700 16px/1 ${BODY}` }}>{trip.host.initial}</span>
                  <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: `400 11px/1 ${BODY}`, color: "var(--ink-500)" }}>Your host</div><div style={{ marginTop: 3, font: `600 14px/1.2 ${BODY}`, color: "var(--ink-900)" }}>{trip.host.name}</div></div>
                </div>
                <button type="button" className="td-ghost" onClick={goHost} style={{ width: "100%", marginTop: "14px", padding: "12px", font: `700 13px/1 ${BODY}`, color: "var(--ink-900)", background: "var(--surface-card)", border: "1px solid var(--ink-200)", borderRadius: "11px", cursor: "pointer" }}>Message on Nomadic Townies</button>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* MOBILE STICKY CTA */}
      <div className="td-mcta" style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 40, display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", background: "var(--surface-card)", borderTop: "1px solid var(--ink-200)", boxShadow: "0 -6px 20px -10px rgba(34,28,23,.18)" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "6px", flexWrap: "wrap" }}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: "19px", lineHeight: 1.1, color: "var(--ink-900)" }}>₹ {trip.price}<sup style={{ fontSize: ".6em", fontWeight: 700, lineHeight: 0, verticalAlign: ".58em", marginLeft: "1px" }}>*</sup></span>
            {trip.showTaxes && <span style={{ font: `600 10px/1.15 ${BODY}`, color: "var(--ink-700)" }}>+ 5% GST + 2% TCS</span>}
          </div>
          <div style={{ marginTop: "2px", font: `400 10.5px/1.2 ${BODY}`, color: "var(--ink-600)" }}><sup style={{ fontSize: ".75em", lineHeight: 0, verticalAlign: ".35em", marginRight: "2px" }}>*</sup>Starting price per person</div>
          {trip.visaHelpEnabled && (
            <button type="button" onClick={() => setVisaOpen(true)} style={{ marginTop: "3px", padding: 0, border: "none", background: "none", color: ACCENT_TEXT, font: `600 11px/1.2 ${BODY}`, textDecoration: "underline", cursor: "pointer" }}>
              Visa help
            </button>
          )}
        </div>
        <button type="button" className="td-cta" onClick={cta.onClick} disabled={cta.disabled} style={{ flex: "none", minHeight: "44px", padding: "12px 22px", font: `700 14px/1 ${BODY}`, color: "var(--brand-on)", background: cta.disabled ? "var(--ink-300)" : ACCENT, border: "none", borderRadius: "12px", cursor: cta.disabled ? "default" : "pointer", whiteSpace: "nowrap" }}>{cta.label}{!cta.disabled && " →"}</button>
      </div>
      {cta.isApproval && (
        <RequestToJoinModal open={cta.modalOpen} onClose={() => cta.setModalOpen(false)} onRequireLogin={() => setOpenL(true)} trip={raw} />
      )}
      {trip.visaHelpEnabled && (
        <VisaHelpModal open={visaOpen} onClose={() => setVisaOpen(false)} trip={raw} />
      )}

      {/* GALLERY LIGHTBOX */}
      {lbIndex !== null && trip.images[lbIndex] && (
        <div onClick={() => setLbIndex(null)} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(20,16,12,.94)", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(52px,8vw,72px) clamp(12px,4vw,64px)" }}>
          <button type="button" aria-label="Close" onClick={() => setLbIndex(null)} style={{ position: "absolute", top: 16, right: 16, width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "rgba(255,255,255,.12)", color: "#fff", border: "none", cursor: "pointer", fontSize: "20px" }}>✕</button>
          {trip.images.length > 1 && (
            <button type="button" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setLbIndex((x) => (x - 1 + trip.images.length) % trip.images.length); }} style={{ position: "absolute", left: "clamp(8px,2vw,24px)", top: "50%", transform: "translateY(-50%)", width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "rgba(255,255,255,.12)", color: "#fff", border: "none", cursor: "pointer", fontSize: "24px" }}>‹</button>
          )}
          <img src={trip.images[lbIndex]} alt={`${trip.title} — photo ${lbIndex + 1}`} onClick={(e) => e.stopPropagation()} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: "12px", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }} />
          {trip.images.length > 1 && (
            <button type="button" aria-label="Next" onClick={(e) => { e.stopPropagation(); setLbIndex((x) => (x + 1) % trip.images.length); }} style={{ position: "absolute", right: "clamp(8px,2vw,24px)", top: "50%", transform: "translateY(-50%)", width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "rgba(255,255,255,.12)", color: "#fff", border: "none", cursor: "pointer", fontSize: "24px" }}>›</button>
          )}
          <div style={{ position: "absolute", bottom: 18, left: 0, right: 0, textAlign: "center", font: `600 13px/1 ${BODY}`, color: "rgba(255,255,255,.85)" }}>{lbIndex + 1} / {trip.images.length}</div>
        </div>
      )}

      <div className="td-footer-wrap">
        <Footer />
      </div>
    </div>
  );
}
