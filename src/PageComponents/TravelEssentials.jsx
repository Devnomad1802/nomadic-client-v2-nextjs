"use client";

import { useMemo, useState } from "react";
import Footer from "@/Component/Footer";
import EssentialCard from "@/Component/TravelEssentials/EssentialCard";
import "./travelEssentials.css";

const humanizeSlug = (slug) =>
  String(slug || "Other")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());

export default function TravelEssentials({
  initialPartners = [],
  initialCategories = [],
}) {
  const [active, setActive] = useState("all");

  const items = useMemo(
    () => (Array.isArray(initialPartners) ? initialPartners : []).filter((p) => p && p.name),
    [initialPartners]
  );

  // Build ordered groups using admin-managed categories only; hide any category
  // that has zero published products.
  const groups = useMemo(() => {
    const byCat = new Map();
    for (const item of items) {
      const key = String(item.category || "other").toLowerCase().trim() || "other";
      if (!byCat.has(key)) byCat.set(key, []);
      byCat.get(key).push(item);
    }

    const sortItems = (arr) =>
      [...arr].sort(
        (a, b) =>
          (b.featured ? 1 : 0) - (a.featured ? 1 : 0) ||
          (Number(a.order) || 0) - (Number(b.order) || 0) ||
          String(a.name || "").localeCompare(String(b.name || ""))
      );

    const serverCats = Array.isArray(initialCategories) ? initialCategories : [];
    const ordered = [];
    const seen = new Set();

    for (const cat of serverCats) {
      if (!cat || cat.isActive === false) continue;
      const slug = String(cat.slug || "").toLowerCase().trim();
      const catItems = byCat.get(slug);
      if (!slug || !catItems || catItems.length === 0) continue;
      seen.add(slug);
      ordered.push({
        slug,
        name: cat.name || humanizeSlug(slug),
        description: cat.description || "",
        items: sortItems(catItems),
      });
    }

    // Safety fallback: if a published product references a slug not yet listed
    // in serverCats, still render it under a readable heading.
    for (const [slug, catItems] of byCat.entries()) {
      if (seen.has(slug) || !catItems.length) continue;
      ordered.push({
        slug,
        name: humanizeSlug(slug),
        description: "",
        items: sortItems(catItems),
      });
    }

    return ordered;
  }, [items, initialCategories]);

  const visibleGroups = useMemo(() => {
    if (active === "all") return groups;
    return groups.filter((g) => g.slug === active);
  }, [groups, active]);

  return (
    <div className="te-page">
      <main className="te-shell">
        <header className="te-header">
          <h1 className="te-title">Travel Essentials</h1>
          <p className="te-subtitle">
            Things we actually pack, use, and recommend to travellers on our trips — nothing sponsored just for the sake of it.
          </p>
        </header>

        {groups.length > 0 && (
          <nav className="te-filters" aria-label="Filter by category">
            <button
              type="button"
              className={`te-chip${active === "all" ? " te-chip--active" : ""}`}
              onClick={() => setActive("all")}
              aria-pressed={active === "all"}
            >
              <span>All</span>
              <span className="te-chip-count">{items.length}</span>
            </button>
            {groups.map((g) => (
              <button
                key={g.slug}
                type="button"
                className={`te-chip${active === g.slug ? " te-chip--active" : ""}`}
                onClick={() => setActive(g.slug)}
                aria-pressed={active === g.slug}
              >
                <span>{g.name}</span>
                <span className="te-chip-count">{g.items.length}</span>
              </button>
            ))}
          </nav>
        )}

        {groups.length === 0 ? (
          <section className="te-empty" aria-live="polite">
            <h2 className="te-empty-title">Our list is being updated</h2>
            <p className="te-empty-text">
              Check back shortly — we&apos;re putting together the gear, cards, and tools we genuinely rely on.
            </p>
          </section>
        ) : visibleGroups.length === 0 ? (
          <section className="te-empty" aria-live="polite">
            <h2 className="te-empty-title">Nothing in this category right now</h2>
            <p className="te-empty-text">
              Try another category above to browse all recommendations.
            </p>
          </section>
        ) : (
          <div className="te-groups">
            {visibleGroups.map((group) => (
              <section key={group.slug} aria-labelledby={`te-group-${group.slug}`}>
                <div className="te-group-head">
                  <div>
                    <h2 id={`te-group-${group.slug}`} className="te-group-title">
                      {group.name}
                    </h2>
                    {group.description && (
                      <p className="te-group-desc">{group.description}</p>
                    )}
                  </div>
                  <span className="te-group-count">
                    {group.items.length} {group.items.length === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="te-grid">
                  {group.items.map((item) => (
                    <EssentialCard key={item._id || item.slug || item.name} item={item} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <footer className="te-disclosure">
          Some links on this page are referral links — if you choose to use them, we may earn a small commission at no extra cost to you.
        </footer>
      </main>

      <Footer />
    </div>
  );
}
