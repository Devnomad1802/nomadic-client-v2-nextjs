"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Footer from "../Component/Footer";
import { trackPartnerClick } from "../services/travelEssentialsApi";
import "./travelEssentials.css";

/* ── Inline icons (stroke = currentColor) ─────────────────────────────── */
const I = {
  bed: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" /><path d="M2 16h20M2 20v-2M22 20v-2" /><path d="M6 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" /></svg>),
  plane: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a1 1 0 0 0-.9.3l-.9.9 5 3-2 2-2.5-.5-.7.8L6 16l1.3 2.2.8-.7-.5-2.5 2-2 3 5 .9-.9a1 1 0 0 0 .3-.9Z" /></svg>),
  compass: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="10" /><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" /></svg>),
  boat: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M2 20a2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1" /><path d="M4 18 3 9h18l-2 9" /><path d="M12 3v6M8 9V6h8v3" /></svg>),
  passport: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="4" y="2" width="16" height="20" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 17h6" /></svg>),
  signal: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12.5a9 9 0 0 1 14 0M8 15.5a5 5 0 0 1 8 0" /><circle cx="12" cy="19" r="1" /></svg>),
  shield: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 2 4 5v6c0 5 3.5 8 8 11 4.5-3 8-6 8-11V5l-8-3Z" /><path d="m9 12 2 2 4-4" /></svg>),
  sparkle: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></svg>),
  grid: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>),
  check: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m20 6-11 11L4 12" /></svg>),
  arrow: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>),
  pin: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>),
  heart: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M19 14c1.5-1.5 3-3.3 3-5.5A4.5 4.5 0 0 0 12 5.5 4.5 4.5 0 0 0 2 8.5c0 2.2 1.5 4 3 5.5l7 7Z" /></svg>),
  globe: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z" /></svg>),
  lock: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>),
};

/* Category metadata — order here defines the "trip stage" order on the rail. */
const CATEGORY_META = {
  stays: { label: "Stays", stage: "Sleep", icon: I.bed, cta: "Book stays" },
  flights: { label: "Flights", stage: "Fly", icon: I.plane, cta: "Find flights" },
  tours: { label: "Tours & Activities", stage: "Explore", icon: I.compass, cta: "Browse tours" },
  transport: { label: "Ferries & Transport", stage: "Get around", icon: I.boat, cta: "Book transport" },
  visa: { label: "Visas & eVisa", stage: "Paperwork", icon: I.passport, cta: "Start your visa" },
  esim: { label: "Stay Connected", stage: "Connect", icon: I.signal, cta: "Get connected" },
  insurance: { label: "Travel Insurance", stage: "Protect", icon: I.shield, cta: "Get covered" },
  other: { label: "More Essentials", stage: "Extras", icon: I.sparkle, cta: "Explore" },
};
const CATEGORY_ORDER = ["stays", "flights", "tours", "transport", "visa", "esim", "insurance", "other"];

const metaFor = (cat) => CATEGORY_META[cat] || CATEGORY_META.other;
const monogram = (name) =>
  String(name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

export default function TravelEssentials({ initialPartners = [] }) {
  const partners = useMemo(
    () => (Array.isArray(initialPartners) ? initialPartners : []),
    [initialPartners]
  );
  const [active, setActive] = useState("all");

  // Categories actually present, in trip-stage order, with counts.
  const categories = useMemo(() => {
    const counts = {};
    partners.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    return CATEGORY_ORDER
      .filter((c) => counts[c])
      .map((c) => ({ key: c, ...metaFor(c), count: counts[c] }));
  }, [partners]);

  const visible = useMemo(() => {
    const list = active === "all" ? partners : partners.filter((p) => p.category === active);
    // Featured first (only surfaced in the "all" view as a hero card), then order.
    return [...list].sort((a, b) => {
      const fa = active === "all" ? (b.featured ? 1 : 0) - (a.featured ? 1 : 0) : 0;
      if (fa !== 0) return fa;
      return (a.order || 0) - (b.order || 0);
    });
  }, [partners, active]);

  const hasData = partners.length > 0;

  return (
    <main className="te-root">
      {/* ── Hero ── */}
      <section className="te-hero">
        <div className="te-wrap te-hero-inner">
          <div className="te-hero-text">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="te-eyebrow">Travel Essentials</span>
              <h1>
                Everything you need to <em>book the trip.</em>
              </h1>
              <p className="te-hero-sub">
                The tools we actually use when we plan a trip. Trusted partners for
                stays, flights, tours, ferries and visas, all in one place.
              </p>
            </motion.div>

            {hasData && (
              <motion.div
                className="te-hero-stats"
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
              >
                <Stat n={partners.length} label="Trusted partners" />
                {categories.slice(0, 4).map((c) => (
                  <Stat key={c.key} n={c.count} label={c.stage} />
                ))}
              </motion.div>
            )}

            <div className="te-disclosure-mini">
              {I.heart({ width: 15, height: 15 })}
              Only partners we use ourselves.
            </div>
          </div>

          {/* Decorative continuous-line travel sketch: backpack, passport,
              ticket, map pin + a small group on a trail. Right side on desktop,
              hidden on phone. Purely decorative. */}
          <motion.div
            className="te-hero-art"
            aria-hidden="true"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <svg viewBox="0 0 320 340" fill="none" xmlns="http://www.w3.org/2000/svg" role="presentation">
              <g
                stroke="var(--brand-500)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                {/* Backpack */}
                <path d="M70 118c0-26 18-44 42-44s42 18 42 44v96c0 9-7 16-16 16H86c-9 0-16-7-16-16v-96Z" />
                <path d="M94 74c0-14 8-24 18-24s18 10 18 24" />
                <path d="M70 150h84" />
                <rect x="92" y="162" width="40" height="34" rx="8" />
                <path d="M100 150v-8c0-7 5-12 12-12s12 5 12 12v8" />
                <path d="M78 214c-10 4-16 12-16 24M146 214c10 4 16 12 16 24" />
              </g>
              <g
                stroke="var(--ink-200)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                {/* Passport */}
                <rect x="186" y="60" width="78" height="100" rx="8" transform="rotate(8 186 60)" />
                <circle cx="232" cy="104" r="15" transform="rotate(8 232 104)" />
                <path d="M224 130l20 3M222 140l24 3" transform="rotate(8 232 104)" />
                {/* Ticket */}
                <path d="M182 196h104c4 0 8 4 8 8v10a8 8 0 0 0 0 16v10c0 4-4 8-8 8H182c-4 0-8-4-8-8v-10a8 8 0 0 0 0-16v-10c0-4 4-8 8-8Z" />
                <path d="M238 196v52" strokeDasharray="3 7" />
              </g>
              {/* Map pin */}
              <g
                stroke="var(--brand-500)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d="M96 272c0-18 14-32 32-32s32 14 32 32c0 24-32 48-32 48s-32-24-32-48Z" />
                <circle cx="128" cy="270" r="11" />
                {/* Trail */}
                <path d="M30 318c40-10 70 6 104 0s70-18 156-6" stroke="var(--ink-300)" strokeDasharray="2 8" />
              </g>
            </svg>
          </motion.div>
        </div>
      </section>

      {/* ── Sticky filter rail ── */}
      {hasData && (
        <div className="te-rail-outer">
          <div className="te-wrap">
            <LayoutGroup id="te-rail">
              <div className="te-rail" role="tablist" aria-label="Filter travel essentials by type">
                <Chip
                  active={active === "all"}
                  onClick={() => setActive("all")}
                  icon={I.grid}
                  label="Everything"
                  count={partners.length}
                />
                {categories.map((c) => (
                  <Chip
                    key={c.key}
                    active={active === c.key}
                    onClick={() => setActive(c.key)}
                    icon={c.icon}
                    label={c.label}
                    count={c.count}
                  />
                ))}
              </div>
            </LayoutGroup>
          </div>
        </div>
      )}

      {/* ── Grid ── */}
      <section className="te-section">
        <div className="te-wrap">
          {!hasData ? (
            <div className="te-empty">
              {I.compass({})}
              <h3>Our travel partners are coming soon</h3>
              <p>
                The partners we trust to book stays, flights, tours and more will
                appear here shortly. Check back soon.
              </p>
            </div>
          ) : (
            <LayoutGroup id="te-grid">
              <motion.div layout className="te-grid">
                <AnimatePresence mode="popLayout">
                  {visible.map((p) => (
                    <PartnerCard
                      key={p._id || p.slug}
                      p={p}
                      featured={active === "all" && p.featured}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            </LayoutGroup>
          )}
        </div>
      </section>

      {/* ── Trust / disclosure strip ── */}
      <section className="te-trust">
        <div className="te-wrap te-trust-inner">
          <div className="te-trust-col">
            <h4>{I.check({})} Hand-picked, never pay-to-list</h4>
            <p>
              Every partner here is a legitimate, well-reviewed company we&apos;d happily
              use ourselves.
            </p>
          </div>
          <div className="te-trust-col">
            <h4>{I.lock({})} You book directly, securely</h4>
            <p>
              Links take you straight to the partner&apos;s own secure checkout. Nomadic
              Townies never sees your payment details. You&apos;re booking with them, not us.
            </p>
          </div>
          <div className="te-trust-col">
            <h4>{I.globe({})} Chosen for real journeys</h4>
            <p>
              Sorted by where you are in the trip: somewhere to sleep, a way to get there,
              things to do, and the paperwork. Plan the whole thing in one place.
            </p>
          </div>
          <p className="te-trust-note">
            <b>Affiliate disclosure.</b> Some links on this page are affiliate links. If you
            book through them, we may earn a small commission, at no extra cost to you. It
            never changes the price you pay, and we only recommend partners we genuinely rate.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}

/* ── Sub-components ───────────────────────────────────────────────────── */
function Stat({ n, label }) {
  return (
    <motion.div
      className="te-stat"
      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
    >
      <b>{n}</b>
      <span>{label}</span>
    </motion.div>
  );
}

function Chip({ active, onClick, icon, label, count }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      className={`te-chip${active ? " is-active" : ""}`}
      onClick={onClick}
    >
      {active && <motion.span layoutId="te-chip-bg" className="te-chip-bg" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
      <span className="te-chip-ic">{icon({})}</span>
      <span className="te-chip-label">{label}</span>
      <span className="te-chip-n">{count}</span>
    </button>
  );
}

// Photo carousel for a partner card: main photo + optional swipe/dots, with the
// logo kept as a small badge overlapping a corner. Lazy-loaded, fixed aspect.
function PhotoViewport({ photos, name, logoUrl }) {
  const [idx, setIdx] = useState(0);
  const startX = useRef(null);
  const n = photos.length;
  const go = (i) => setIdx(((i % n) + n) % n);

  const onTouchStart = (e) => { startX.current = e.touches[0]?.clientX ?? null; };
  const onTouchEnd = (e) => {
    if (startX.current == null) return;
    const dx = (e.changedTouches[0]?.clientX ?? startX.current) - startX.current;
    if (dx > 40) go(idx - 1);
    else if (dx < -40) go(idx + 1);
    startX.current = null;
  };

  return (
    <div className="te-card-photo" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="te-photo-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {photos.map((ph, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={ph.url}
            alt={n > 1 ? `${name} — photo ${i + 1} of ${n}` : `${name} product photo`}
            loading="lazy"
          />
        ))}
      </div>

      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="te-photo-logo" src={logoUrl} alt={`${name} logo`} loading="lazy" />
      ) : (
        <div className="te-photo-logo te-photo-logo--mono" aria-hidden="true">{monogram(name)}</div>
      )}

      {n > 1 && (
        <div className="te-photo-dots" role="tablist" aria-label={`${name} photos`}>
          {photos.map((_, i) => (
            <button
              type="button"
              key={i}
              className={`te-photo-dot${i === idx ? " is-active" : ""}`}
              aria-label={`Show photo ${i + 1} of ${n}`}
              aria-selected={i === idx}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PartnerCard({ p, featured }) {
  const meta = metaFor(p.category);
  const accent = p.brandColor && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(p.brandColor) ? p.brandColor : undefined;
  const ctaLabel = p.ctaLabel || `${meta.cta} on ${p.name}`;
  const highlights = Array.isArray(p.highlights) ? p.highlights.filter(Boolean).slice(0, 4) : [];
  const photos = Array.isArray(p.photos) ? p.photos.filter((x) => x && x.url) : [];
  const hasPhotos = photos.length > 0;

  // When there's a photo the logo moves onto it as a corner badge, so the head
  // shows only the category pill. Without a photo the markup is unchanged.
  const head = (
    <div className="te-card-head">
      {!hasPhotos && (p.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="te-card-logo" src={p.logoUrl} alt={`${p.name} logo`} loading="lazy" />
      ) : (
        <div className="te-monogram" aria-hidden="true">{monogram(p.name)}</div>
      ))}
      <span className="te-cat-pill">{meta.icon({})} {meta.label}</span>
    </div>
  );

  const body = (
    <div className="te-card-body">
      <h3 className="te-name">{p.name}</h3>
      {p.tagline && <p className="te-tagline">{p.tagline}</p>}
      {p.description && <p className="te-desc">{p.description}</p>}

      {highlights.length > 0 && (
        <div className="te-highlights">
          {highlights.map((h, i) => (
            <span className="te-hl" key={i}>{I.check({})} {h}</span>
          ))}
        </div>
      )}

      {(p.coverage || p.discountNote) && (
        <div className="te-meta-line">
          {p.coverage && <span>{I.pin({})} {p.coverage}</span>}
          {p.discountNote && <span className="te-discount">{p.discountNote}</span>}
        </div>
      )}

      <div className="te-card-foot">
        <a
          className="te-cta"
          href={p.affiliateUrl}
          target="_blank"
          rel="sponsored noopener noreferrer"
          onClick={() => trackPartnerClick(p._id)}
        >
          {ctaLabel} {I.arrow({})}
        </a>
      </div>
    </div>
  );

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className={`te-card${featured ? " is-featured" : ""}${hasPhotos ? " has-photo" : ""}`}
      style={accent ? { "--te-accent": accent } : undefined}
    >
      {p.badge && <span className="te-badge">{p.badge}</span>}

      {hasPhotos ? (
        <>
          <PhotoViewport photos={photos} name={p.name} logoUrl={p.logoUrl} />
          <div className="te-card-content">
            {head}
            {body}
          </div>
        </>
      ) : (
        <>
          {head}
          {body}
        </>
      )}
    </motion.article>
  );
}
