"use client";

/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./meetHosts.css";
import Footer from "../Component/Footer";
import BecomeHostModal from "./BecomeHostModal";
import HostFeatureCard, { HOST_CARD_CSS, countHostTrips } from "../Component/Host/HostFeatureCard";
import { useGetAllHostsQuery } from "../services";
import { useGetTripsQuery } from "../services/TripApis";

const HERO_IMG = "https://images.unsplash.com/photo-1454942901704-3c44c11b2ad1?auto=format&fit=crop&w=1600&q=70";
const BECOME_IMG = "https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=1400&q=70";
// Clean default cover when a host has no image (no random initials / blank cards)
const DEFAULT_COVER = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=65";
const DEFAULT_BIO = "Curating meaningful travel experiences with Nomadic Townies.";
const truncate = (s, n) => { const t = `${s || ""}`.trim(); return t.length > n ? `${t.slice(0, n).trim()}…` : t; };
const norm = (s) => (s || "").toLowerCase().trim();
const slugify = (str) =>
  String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const cleanHostSlug = (slug, id) => {
  let s = String(slug || id || "").trim();
  return s.replace(/^\/?hosts?\//i, "").replace(/^\//, "");
};

const isTripForHost = (trip, host) => {
  if (!trip || !host) return false;
  const hostId = `${host._id || host.id || ""}`;
  const hostSlug = cleanHostSlug(host.seoSlug, hostId) || slugify(host.hostTitle || host.hostName || "");

  const tripHostObj = trip.host;
  if (!tripHostObj) return false;

  if (typeof tripHostObj === "string" || typeof tripHostObj === "number") {
    return `${tripHostObj}` === hostId;
  }
  if (typeof tripHostObj === "object") {
    const tHostId = `${tripHostObj._id || tripHostObj.id || ""}`;
    const tHostSlug = cleanHostSlug(tripHostObj.seoSlug, tHostId) || slugify(tripHostObj.hostTitle || tripHostObj.hostName || "");
    if (tHostId && hostId && tHostId === hostId) return true;
    if (tHostSlug && hostSlug && tHostSlug === hostSlug) return true;
  }
  return false;
};

// Neutral default avatar icon (used instead of raw initials when no logo)
const PinSvg = () => (<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" /><circle cx="12" cy="10" r="2.6" /></svg>);
const TickSvg = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>);

const MeetHosts = ({ initialHosts }) => {
  const navigate = useNavigate();
  const { data, isLoading: queryLoading } = useGetAllHostsQuery(undefined, { skip: !!initialHosts });
  const { data: tripsRes } = useGetTripsQuery();

  const allTrips = useMemo(() => {
    return Array.isArray(tripsRes?.data) ? tripsRes.data : Array.isArray(tripsRes) ? tripsRes : [];
  }, [tripsRes]);

  // Eligibility mirrors the backend's public rule: showOnWebsite !== false.
  // (Previously filtered on isActive, which hid valid public hosts like a newly
  // added one whose isActive flag is false but showOnWebsite is true.)
  const hosts = useMemo(() => {
    const list = initialHosts || (Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []);
    return (Array.isArray(list) ? list : []).filter((h) => h?.showOnWebsite !== false);
  }, [data, initialHosts]);

  const isLoading = initialHosts ? false : queryLoading;

  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loc, setLoc] = useState("All");
  const [spec, setSpec] = useState("All");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [typeFilter, setTypeFilter] = useState("ALL"); // ALL | INDEPENDENT | NOMADIC_CREW
  const [openHost, setOpenHost] = useState(false);

  const handleViewExperiences = (e, c) => {
    e.stopPropagation();
    const hostTrips = allTrips.filter((t) => isTripForHost(t, c.raw || c));

    if (hostTrips.length === 1) {
      const singleTrip = hostTrips[0];
      const destSlug = slugify(singleTrip.location || singleTrip.destination || "trip");
      navigate(`/trips/${destSlug}/${singleTrip.seoSlug || singleTrip._id}`);
    } else {
      navigate(`/hosts/${cleanHostSlug(c.seoSlug, c.id)}?tab=experiences`);
    }
    window.scrollTo(0, 0);
  };

  const card = (h) => ({
    id: h?._id,
    seoSlug: cleanHostSlug(h?.seoSlug, h?._id),
    name: h?.hostTitle || h?.hostName || "Host",
    specialty: (Array.isArray(h?.specialties) && h.specialties[0]) || h?.hostTitle || "",
    location: [h?.city, h?.state].filter(Boolean).join(", ") || h?.location || "",
    // Card description fallback chain: shortBio → cardDescription → about(trunc) → tagline → safe default
    bio: h?.shortBio || h?.cardDescription || truncate(h?.hostOverview, 150) || h?.tagline || DEFAULT_BIO,
    image: h?.coverImage || h?.brandingLogo || DEFAULT_COVER,
    logo: h?.brandingLogo || "",
    // Review-derived rating from the server (null = no ratings yet). Never faked.
    rating: h?.rating != null ? Number(h.rating) : null,
    reviews: Number(h?.reviewCount ?? h?.reviewsCount ?? h?.totalReviews) || 0,
    experiences: countHostTrips(h, allTrips),
    verified: h?.isVerified || h?.status === "approved",
    hostType: h?.hostType || "INDEPENDENT",
    isCrew: (h?.hostType || "INDEPENDENT") === "NOMADIC_CREW",
    specialties: Array.isArray(h?.specialties) ? h.specialties : [],
    regions: Array.isArray(h?.regionsHosted) ? h.regionsHosted.filter(Boolean) : [],
    raw: h,
  });

  // `card()` derives `experiences` from allTrips (countHostTrips), so the memo
  // must recompute when trips finish loading — otherwise every host is frozen
  // at the 0 computed before the trips query resolved.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cards = useMemo(() => hosts.map(card), [hosts, allTrips]);

  const locations = useMemo(() => ["All", ...Array.from(new Set(cards.map((c) => c.location).filter(Boolean)))], [cards]);
  const specialties = useMemo(() => ["All", ...Array.from(new Set(cards.flatMap((c) => c.specialties).filter(Boolean)))], [cards]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((c) => {
      if (typeFilter !== "ALL" && (c.hostType || "INDEPENDENT") !== typeFilter) return false;
      if (verifiedOnly && !c.verified) return false;
      if (loc !== "All" && c.location !== loc) return false;
      if (spec !== "All" && !c.specialties.includes(spec)) return false;
      if (q) {
        const hay = [c.name, c.location, c.bio, ...c.specialties, ...c.regions].filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cards, search, loc, spec, verifiedOnly, typeFilter]);

  return (
    <div className="mhpg">
      <style>{HOST_CARD_CSS}</style>
      {/* Head tags (title, description, canonical, OG/Twitter) are emitted server-side by this route's page.tsx metadata. The duplicate react-helmet-async block was removed to avoid a second <title>. */}

      {/* HERO */}
      <section className="hero">
        <img src={HERO_IMG} alt="Travellers and hosts in the mountains" />
        <div className="hero-inner">
          <div className="wrap">
            <div className="hero-eyebrow">A curated marketplace of hosts</div>
            <h1>Meet the verified hosts behind every experience</h1>
            <p className="sub">Every trip on Nomadic Townies is host-led. Browse real, verified local hosts, community hosts and experience hosts — from adventure and wellness to backpacking and cultural experiences — and book directly with the person leading it.</p>
          </div>
        </div>
      </section>

      <div className="wrap">
        {/* SEARCH */}
        <div className="search-bar">
          <svg className="search-ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && setSearch(draft)}
            placeholder="Search by host, experience, destination, category or expertise…"
          />
          <button className="go" onClick={() => setSearch(draft)}>Search</button>
        </div>

        {/* FILTERS (only those backed by real data) */}
        <div className="filters">
          <span className={`filter-sel${loc !== "All" ? " active" : ""}`}>
            <PinSvg />
            <select aria-label="Filter hosts by location" value={loc} onChange={(e) => setLoc(e.target.value)}>
              {locations.map((l) => <option key={l} value={l}>{l === "All" ? "Location" : l}</option>)}
            </select>
          </span>
          <span className={`filter-sel${spec !== "All" ? " active" : ""}`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></svg>
            <select aria-label="Filter hosts by specialty" value={spec} onChange={(e) => setSpec(e.target.value)}>
              {specialties.map((s) => <option key={s} value={s}>{s === "All" ? "Category" : s}</option>)}
            </select>
          </span>
          <div className={`filter-verified${verifiedOnly ? " on" : ""}`} onClick={() => setVerifiedOnly((v) => !v)} role="button" tabIndex={0}>
            <span className="toggle-sw" /> Verified only
          </div>
          <div style={{ display: "flex", gap: 6, marginLeft: 4, flexWrap: "wrap" }} role="group" aria-label="Filter hosts by type">
            {[["ALL", "All"], ["INDEPENDENT", "Independent"], ["NOMADIC_CREW", "Nomadic Crew"]].map(([v, l]) => (
              <button
                key={v}
                type="button"
                aria-pressed={typeFilter === v}
                onClick={() => setTypeFilter(v)}
                style={{ cursor: "pointer", padding: "7px 13px", borderRadius: 999, fontSize: 13, fontWeight: 700, fontFamily: "inherit", border: typeFilter === v ? "1.5px solid var(--brand-600)" : "1px solid var(--ink-200)", background: typeFilter === v ? "var(--brand-600)" : "var(--surface-card)", color: typeFilter === v ? "var(--brand-on)" : "var(--ink-700)" }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* TRUST STRIP */}
        <div className="trust-strip" role="list">
          <span role="listitem"><TickSvg /> Verified Hosts</span>
          <span role="listitem"><TickSvg /> Curated Experiences</span>
          <span role="listitem"><TickSvg /> Trusted Community</span>
          <span role="listitem"><TickSvg /> Secure Bookings</span>
        </div>

        <div className="result-line"><b>{filtered.length}</b> host{filtered.length === 1 ? "" : "s"}{search || loc !== "All" || spec !== "All" || verifiedOnly || typeFilter !== "ALL" ? " match your filters" : ""}</div>

        {/* GRID */}
        {isLoading ? (
          <div className="cat-loading">Loading hosts…</div>
        ) : filtered.length > 0 ? (
          <div className="hh2-grid">
            {filtered.map((c) => (
              <HostFeatureCard
                key={c.id}
                c={c}
                onOpen={(cc) => { navigate(`/hosts/${cc.seoSlug || cc.id}`); window.scrollTo(0, 0); }}
                onExperiences={handleViewExperiences}
              />
            ))}
          </div>
        ) : (
          <div className="empty">No hosts match your search — try clearing the filters.</div>
        )}

        {/* BECOME A HOST */}
        <section className="become">
          <img src={BECOME_IMG} alt="Host a trip with Nomadic Townies" />
          <div className="become-inner">
            <div className="become-eyebrow">For hosts &amp; organizers</div>
            <h2>Share what you love. Host with us.</h2>
            <p>Reach a community of travellers who are actively looking for real, meaningful experiences — not tourist traps. We curate, verify, and help you fill your trips.</p>
            <div className="become-actions">
              <a className="btn-light" onClick={() => setOpenHost(true)} style={{ cursor: "pointer" }}>
                Become a Host
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </a>
              <a className="btn-outline" onClick={() => navigate("/become-a-host")} style={{ cursor: "pointer" }}>How it works</a>
            </div>
          </div>
        </section>
      </div>

      <Footer />
      <BecomeHostModal open={openHost} onClose={() => setOpenHost(false)} />
    </div>
  );
};

export default MeetHosts;
