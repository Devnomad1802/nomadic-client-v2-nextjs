"use client";

/* eslint-disable react/prop-types */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Component/Home/homeV3.css";

import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import TripsV3 from "../Component/Home/TripsV3";
import CategoriesV3 from "../Component/Home/CategoriesV3";
import HostHighlight from "../Component/Home/HostHighlight";
import ReviewsV3 from "../Component/Home/ReviewsV3";
import BlogV3 from "../Component/Home/BlogV3";
import Footer from "../Component/Footer";
import { trackFunnel, tripParams, FUNNEL_EVENTS } from "../utils/funnelEvents";
import dynamic from "next/dynamic";
const EnquirNow = dynamic(() => import("../Modals/EnquirNow"), { ssr: false });
import compass_import from "../assets/compass.png";
const compass = compass_import?.src || compass_import;

const marqueeTags = [
  "Community Trips", "Backpacking Adventures", "Wellness Retreats", "Yoga Retreats",
  "Cultural Immersions", "Creative Workshops", "Digital Nomad", "Offbeat Getaways",
  "Group Travel", "Festivals & Events",
];

const trustBadges = [
  { icon: <VerifiedUserOutlinedIcon />, title: "Verified", sub: "Local Hosts" },
  { icon: <GroupsOutlinedIcon />, title: "Handpicked", sub: "Experiences" },
  { icon: <EventAvailableOutlinedIcon />, title: "Secure", sub: "Payments" },
  { icon: <SupportAgentOutlinedIcon />, title: "24/7", sub: "Traveller Support" },
];

const whyCards = [
  { icon: <LayersOutlinedIcon />, title: "Curated, not collected", text: "We don't list everything. We list what we'd join ourselves. Every host is vetted, every experience reviewed, and only the ones that pass become part of Nomadic Townies. Fewer options, chosen with care." },
  { icon: <GroupsOutlinedIcon />, title: "Led by people, not itineraries", text: "Behind every experience is a real host with a face, a name, and a reason they do this. You're not travelling with a company. You're travelling with a person — and often, a community you'll stay in touch with long after you're home." },
  { icon: <BoltOutlinedIcon />, title: "Transformative, not transactional", text: "We don't sell places. We create the moments that quietly rearrange you — a conversation by a fire, a summit you didn't think you'd reach, a table full of people who were strangers this morning. You leave with more than photos." },
];

const hostPerks = [
  { title: "Curated experiences", text: "Hand-picked trips led by trusted community hosts." },
  { title: "Travel with your kind", text: "Join small groups of like-minded travellers." },
  { title: "Book in minutes", text: "Reserve your spot fast — simple, secure checkout." },
];

const matchTripFromLink = (link, trips) => {
  if (!link || !Array.isArray(trips) || trips.length === 0) return null;
  let path = link;
  if (/^https?:\/\//i.test(path)) {
    try {
      const u = new URL(path);
      if (!/nomadictownies\.com$/i.test(u.hostname)) return null;
      path = u.pathname;
    } catch {
      return null;
    }
  }
  const m = path.split("?")[0].split("#")[0].match(/^\/trips\/(.+?)\/?$/i);
  if (!m) return null;
  const parts = m[1].split("/").filter(Boolean);
  const slug = decodeURIComponent(parts[parts.length - 1] || "").toLowerCase().trim();
  if (!slug) return null;
  return (
    trips.find((t) => String(t?.seoSlug || "").toLowerCase().trim() === slug) ||
    trips.find((t) => String(t?._id || "").toLowerCase().trim() === slug) ||
    null
  );
};

const HomeV3 = ({
  homebg,
  homeLinks = [],
  homeTexts = [],
  homeEyebrows = [],
  homeHeadlines = [],
  homeHighlights = [],
  homeFacts = [],
  homeButtonLabels = [],
  homeShowPrices = [],
  homeFocusPoints = [],
  homeVideo,
  toggle,
  categorySectionTitle,
  categorySectionSubtitle,
  initialTrips = [],
  initialBlogs = [],
  initialCategories = [],
}) => {
  const navigate = useNavigate();
  const [opene, setOpene] = useState(false);
  const toggelModele = () => setOpene(!opene);
  const heroImg = Array.isArray(homebg) ? homebg[0] : homebg;
  // Per-banner link, legacy text & coded "trip hero" copy (same order as homebg).
  const [slide, setSlide] = useState(0);
  const safeLink = (v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return (s.startsWith("/") && !s.startsWith("//")) || /^https:\/\//i.test(s) ? s : "";
  };
  const focusPos = (idx) => {
    const v = Array.isArray(homeFocusPoints) ? String(homeFocusPoints[idx] || "").trim().toLowerCase() : "";
    if (v === "top") return "center top";
    if (v === "bottom") return "center bottom";
    return "center center";
  };
  const showingImages = !(toggle && homeVideo) && Array.isArray(homebg) && homebg.length > 0;
  const heroLink = showingImages ? safeLink(Array.isArray(homeLinks) ? homeLinks[slide] : "") : "";
  const heroText = showingImages && Array.isArray(homeTexts) ? String(homeTexts[slide] || "").trim() : "";
  const heroEyebrow = showingImages && Array.isArray(homeEyebrows) ? String(homeEyebrows[slide] || "").trim() : "";
  const heroHeadline = showingImages && Array.isArray(homeHeadlines) ? String(homeHeadlines[slide] || "").trim() : "";
  const heroHighlight = showingImages && Array.isArray(homeHighlights) ? String(homeHighlights[slide] || "").trim() : "";
  const heroFacts = showingImages && Array.isArray(homeFacts) ? String(homeFacts[slide] || "").trim() : "";
  const heroButtonLabel =
    showingImages && Array.isArray(homeButtonLabels) && String(homeButtonLabels[slide] || "").trim()
      ? String(homeButtonLabels[slide]).trim()
      : "Book now";
  const heroShowPrice = showingImages && Array.isArray(homeShowPrices) ? Boolean(homeShowPrices[slide]) : false;
  const isTripHero = Boolean(heroHeadline);
  const matchedTrip = isTripHero && heroShowPrice ? matchTripFromLink(heroLink, initialTrips) : null;
  const heroPrice = matchedTrip && Number(matchedTrip.price) > 0 ? Number(matchedTrip.price) : 0;
  const heroCtaHref = heroLink || "/experiences";
  const heroLinkExternal = /^https:\/\//i.test(heroCtaHref) && !/^https:\/\/(www\.)?nomadictownies\.com(\/|$)/i.test(heroCtaHref);
  const onHeroCtaClick = () => {
    trackFunnel(FUNNEL_EVENTS.HERO_CTA_CLICK, {
      banner_index: slide,
      button_label: heroButtonLabel,
      destination_url: heroCtaHref,
      ...(matchedTrip ? tripParams(matchedTrip) : {}),
    });
  };

  return (
    <div className="ntv3">
      {/* Head tags (title, description, canonical, OG/Twitter) are emitted server-side by this route's page.tsx metadata. The duplicate react-helmet-async block was removed to avoid a second <title>. */}

      <EnquirNow opene={opene} setOpene={setOpene} toggelModele={toggelModele} />

      {/* ── HERO (coded Trip Hero if Headline set; legacy text if homeTexts set; else photo + Explore pill) ── */}
      <section className={`hero${heroLink ? " has-link" : ""}${isTripHero ? " hero--trip" : heroText ? " has-text" : " hero--photo"}`}>
        {toggle && homeVideo ? (
          <video className="hero-media" src={homeVideo} autoPlay muted loop playsInline />
        ) : Array.isArray(homebg) && homebg.length > 0 ? (
          <Swiper
            className="hero-media"
            modules={[Autoplay, EffectFade]}
            effect="fade"
            loop={homebg.length > 1}
            allowTouchMove={false}
            autoplay={{ delay: 4500, disableOnInteraction: false }}
            onSlideChange={(s) => setSlide(s.realIndex)}
          >
            {homebg.map((img, i) => (
              <SwiperSlide key={i}>
                <img src={img} alt={`Nomadic Townies experiences ${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: focusPos(i) }} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : heroImg ? (
          <img className="hero-media" src={heroImg} alt="Nomadic Townies experiences" style={{ objectPosition: focusPos(0) }} />
        ) : (
          <div className="hero-media" style={{ background: "linear-gradient(145deg,#1a1410,#2c2018 40%,#3d2b1a 70%,#1a1208)" }} />
        )}
        {isTripHero ? <div className="hero-trip-overlay" /> : heroText ? <div className="hero-overlay" /> : null}
        {heroLink && (
          <a
            className="hero-link"
            href={heroLink}
            aria-label={isTripHero ? `${heroHeadline}${heroHighlight ? ` ${heroHighlight}` : ""}` : heroText || "Open this banner's page"}
            onClick={isTripHero ? onHeroCtaClick : undefined}
            {...(heroLinkExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          />
        )}
        {isTripHero ? (
          <div className="hero-content hero-trip-content">
            <div className="wrap">
              <div className="hero-trip-block">
                {heroEyebrow && <div className="hero-trip-eyebrow">{heroEyebrow}</div>}
                <h1 className="hero-trip-h1">
                  <span className="hero-trip-line1">{heroHeadline}</span>
                  {heroHighlight && <span className="hero-trip-line2">{heroHighlight}</span>}
                </h1>
                {heroFacts && <p className="hero-trip-facts">{heroFacts}</p>}
                <div className="hero-trip-actions">
                  {heroPrice > 0 && (
                    <div className="hero-trip-price">
                      <span className="hero-trip-price-val">
                        ₹{heroPrice.toLocaleString("en-IN")}
                        <sup className="hero-trip-price-star">*</sup>
                      </span>
                      <span className="hero-trip-price-note">*Starting price per person</span>
                    </div>
                  )}
                  <a
                    className="hero-trip-btn"
                    href={heroCtaHref}
                    onClick={onHeroCtaClick}
                    {...(heroLinkExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {heroButtonLabel}
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : heroText ? (
          <div className="hero-content">
            <div className="wrap">
              <h1 className="hero-h1">{heroText}</h1>
              {heroLink && (
                <a className="hero-banner-cta" href={heroLink} {...(heroLinkExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  Explore <ArrowForwardIcon sx={{ fontSize: 15 }} />
                </a>
              )}
            </div>
          </div>
        ) : (
          <>
            <h1 className="sr-only">Nomadic Townies — Curated Travel Experiences &amp; Community Trips</h1>
            {heroLink && (
              <a
                className="hero-photo-pill"
                href={heroLink}
                {...(heroLinkExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                Explore <ArrowForwardIcon sx={{ fontSize: 14 }} />
              </a>
            )}
          </>
        )}
      </section>

      {/* ── MARQUEE (hidden for now; uncomment to restore) ──
      <div className="marquee-strip">
        <div className="marquee-inner">
          {[...marqueeTags, ...marqueeTags].map((tag, i) => (
            <span className="marquee-tag" key={i}><span className="marquee-dot" />{tag}</span>
          ))}
        </div>
      </div>
      */}

      {/* ── TRUST BADGES BAR ── */}
      <div className="trust-bar">
        <div className="wrap">
          <div className="trust-items">
            {trustBadges.map((b, i) => (
              <div key={i} style={{ display: "contents" }}>
                <div className="trust-item">
                  <div className="trust-item-icon">{b.icon}</div>
                  <div>
                    <div className="trust-item-title">{b.title}</div>
                    <div className="trust-item-sub">{b.sub}</div>
                  </div>
                </div>
                {i < trustBadges.length - 1 && <div className="trust-divider" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── UPCOMING TRIPS — initialTrips from server ensures Google can index trip titles ── */}
      <TripsV3 initialTrips={initialTrips} initialCategories={initialCategories} />

      {/* ── HOST HIGHLIGHT — hosts section, now below Upcoming Trips ── */}
      <HostHighlight />

      {/* ── CATEGORIES (live, design cards) ── */}
      <CategoriesV3 carousel sectionTitle={categorySectionTitle} sectionSubtitle={categorySectionSubtitle} initialCategories={initialCategories} initialTrips={initialTrips} />

      {/* ── WHY NOMADIC TOWNIES ── */}
      <section className="section" style={{ background: "var(--surface)" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 52px" }}>
            <div className="section-label" style={{ justifyContent: "center" }}>
              <span className="section-label-bar" />Why Nomadic Townies<span className="section-label-bar" />
            </div>
            <h2 className="section-h">Not another travel site. A new way to travel.</h2>
            <p className="section-sub">Most platforms hand you a package and a stranger with a clipboard. We do the opposite. We find the people worth travelling with — hosts who know a place because they live it — and build every experience around connection, not logistics.</p>
          </div>
          <div className="why-grid">
            {whyCards.map((c, i) => (
              <div className="why-card" key={i}>
                <div className="why-ic">{c.icon}</div>
                <h3 className="why-title">{c.title}</h3>
                <p className="why-text">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT (warm peach gradient on light themes, deep tint on dark) ── */}
      <section className="section about-band" style={{ position: "relative", overflow: "hidden" }}>
        <div className="wrap">
          <div className="about-grid" style={{ textAlign: "left" }}>
            <div>
              <div className="section-label"><span className="section-label-bar" />About Us</div>
              <h2 className="section-h" style={{ marginBottom: 16 }}>
                Hey Explorer,<br />
                <em style={{ fontFamily: "var(--playfair)", fontStyle: "italic", color: "var(--orange)" }}>Welcome to Nomadic Townies!</em>
              </h2>
              <p style={{ fontSize: 16, color: "var(--text)", lineHeight: 1.7, marginBottom: 16 }}>
                Ever wondered how it all began? Let&apos;s rewind to 2020. Amid dreams and wanderlust, a
                group of passionate friends came together with one mission: to make travel more
                meaningful, mindful, and accessible for everyone.
              </p>
              <p style={{ fontSize: 16, color: "var(--text)", lineHeight: 1.7, marginBottom: 28 }}>
                We&apos;re a curated marketplace for transformative travel experiences. Community
                trips, backpacking adventures, wellness retreats, workshops and cultural immersions
                where passionate independent hosts bring their best experiences to people ready to
                be changed by travel.
              </p>
              <button className="btn btn-orange btn-md" onClick={() => navigate("/about-us")}>More About Us</button>
            </div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
              <img src={compass} alt="Nomadic Townies compass" className="compass-anim" />
            </div>
          </div>
        </div>
      </section>

      {/* ── REVIEWS (live, design testimonials) — lighter pink, per HTML ── */}
      <ReviewsV3 />

      {/* ── BLOG — initialBlogs from server ensures Google can index blog titles ── */}
      <BlogV3 initialBlogs={initialBlogs} />

      {/* ── HOST BAND ── */}
      <section className="host-band">
        <div className="host-band-scrim" />
        <div className="wrap" style={{ position: "relative", zIndex: 2 }}>
          <div className="host-grid">
            <div>
              <div className="section-label" style={{ color: "var(--hostband-eyebrow)" }}>
                <span style={{ width: 22, height: 2, background: "var(--hostband-eyebrow)", borderRadius: 2, display: "block" }} />
                Community-led travel
              </div>
              <h2 style={{ fontFamily: "var(--playfair)", color: "var(--hostband-heading)", fontSize: "clamp(26px,3.5vw,46px)", fontWeight: 700, margin: "14px 0 16px", lineHeight: 1.1, letterSpacing: "-.02em" }}>
                Real trips, real people.<br />
                <em style={{ color: "var(--hostband-em)", fontStyle: "italic" }}>Find your next adventure.</em>
              </h2>
              <p style={{ fontSize: 17, color: "var(--hostband-text)", lineHeight: 1.65, maxWidth: 500, marginBottom: 32 }}>
                Discover community-led experiences hosted by people who live them.
                Browse curated trips, join a like-minded crew, and book your spot in minutes.
              </p>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <button className="btn btn-orange btn-lg" onClick={() => navigate("/experiences")}>Explore Trips</button>
                <button className="btn btn-lg" style={{ background: "var(--hostband-sec-bg)", color: "var(--hostband-sec-color)", border: "1.5px solid var(--hostband-sec-border)" }} onClick={() => navigate("/hosts")}>Meet Our Hosts</button>
              </div>
            </div>
            <div className="host-perks">
              {hostPerks.map((p, i) => (
                <div className="host-perk" key={i}>
                  <CheckCircleIcon sx={{ color: "var(--hostband-check)", flexShrink: 0, mt: "2px", fontSize: 22 }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "var(--hostband-perk-title)", marginBottom: 3 }}>{p.title}</div>
                    <div style={{ fontSize: 13.5, color: "var(--hostband-perk-text)", lineHeight: 1.5 }}>{p.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="cta-band">
        <div className="wrap">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--ctaband-pill-bg)", color: "var(--ctaband-pill-color)", fontSize: 13, fontWeight: 600, padding: "7px 16px", borderRadius: 999, border: "1px solid var(--ctaband-pill-border)", marginBottom: 24 }}>
            Join our growing community of travellers
          </span>
          <h2 style={{ fontFamily: "var(--playfair)", color: "var(--ctaband-heading)", fontSize: "clamp(28px,4vw,54px)", fontWeight: 700, lineHeight: 1.08, letterSpacing: "-.02em", marginBottom: 16 }}>
            Somewhere, a host is waiting to show you their world.
          </h2>
          <p style={{ fontSize: 17, color: "var(--ctaband-text)", lineHeight: 1.6, maxWidth: 500, margin: "0 auto 36px" }}>
            Not a package. Not a tour. A person who&apos;ll turn a place into a story you keep. Come find them.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-lg" style={{ background: "var(--ctaband-pri-bg)", color: "var(--ctaband-pri-color)", fontWeight: 700, boxShadow: "0 6px 20px rgba(0,0,0,.16)" }} onClick={() => navigate("/hosts")}>Meet the hosts</button>
            <button className="btn btn-lg" style={{ background: "var(--ctaband-sec-bg)", color: "var(--ctaband-sec-color)", border: "1.5px solid var(--ctaband-sec-border)" }} onClick={() => navigate("/experiences")}>Explore experiences</button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomeV3;
