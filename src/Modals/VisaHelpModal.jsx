"use client";

/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { baseUrl, toCdn } from "../utils/api";
import { trackFunnel, tripParams, FUNNEL_EVENTS } from "../utils/funnelEvents";

const VisaHelpModal = ({ open, onClose, trip }) => {
  const [partner, setPartner] = useState({ partnerName: "", partnerPhone: "", partnerLogo: "" });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [travellers, setTravellers] = useState("1");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    fetch(`${baseUrl}/visa-settings`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) {
          setPartner({
            partnerName: d.partnerName || "",
            partnerPhone: d.partnerPhone || "",
            partnerLogo: d.partnerLogo ? toCdn(d.partnerLogo) : "",
          });
        }
      })
      .catch(() => {});
    const onKey = (e) => {
      if (e.key === "Escape") {
        setError("");
        setSuccess(false);
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const closeModal = () => {
    setError("");
    setSuccess(false);
    onClose?.();
  };

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const count = parseInt(travellers, 10);
    if (!name.trim() || name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!phone.trim() || (phone.match(/\d/g) || []).length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!Number.isFinite(count) || count < 1 || count > 50) {
      setError("Please enter a valid number of travellers (1–50).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/visa-enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          travellers: count,
          tripId: trip?._id || "",
          tripTitle: trip?.title || "",
          tripSlug: trip?.seoSlug || "",
          website, // honeypot
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || "Could not submit your request. Please try again.");
        setSubmitting(false);
        return;
      }
      trackFunnel(FUNNEL_EVENTS.VISA_HELP_SUBMIT, {
        ...tripParams(trip),
        travellers: count,
      });
      setSubmitting(false);
      setSuccess(true);
    } catch {
      setSubmitting(false);
      setError("Network error. Please check your connection and try again.");
    }
  };

  const partnerLabel = partner.partnerName || "our visa partner";

  const fieldStyle = {
    width: "100%",
    padding: "11px 13px",
    borderRadius: "10px",
    border: "1px solid var(--ink-200)",
    background: "var(--surface)",
    color: "var(--ink-900)",
    fontSize: "14px",
    fontFamily: "var(--inter)",
    boxSizing: "border-box",
    outline: "none",
  };
  const labelStyle = {
    display: "block",
    fontSize: "12.5px",
    fontWeight: 600,
    color: "var(--ink-800)",
    marginBottom: "5px",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="visa-help-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1400,
        background: "rgba(22, 18, 14, 0.56)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          maxHeight: "92vh",
          overflowY: "auto",
          background: "var(--surface-card)",
          borderRadius: "18px",
          border: "1px solid var(--ink-200)",
          boxShadow: "0 24px 60px -16px rgba(0, 0, 0, 0.35)",
          padding: "24px",
          color: "var(--ink-900)",
          fontFamily: "var(--inter)",
          textAlign: "left",
          position: "relative",
        }}
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close visa help modal"
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 32,
            height: 32,
            borderRadius: "999px",
            border: "1px solid var(--ink-200)",
            background: "var(--surface)",
            color: "var(--ink-700)",
            fontSize: "18px",
            lineHeight: 1,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          ×
        </button>

        <h2
          id="visa-help-title"
          style={{
            margin: "0 36px 8px 0",
            fontFamily: "var(--playfair)",
            fontSize: "24px",
            fontWeight: 700,
            color: "var(--ink-900)",
            lineHeight: 1.15,
          }}
        >
          Visa help
        </h2>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "10px 12px",
            borderRadius: "12px",
            background: "var(--surface-soft)",
            border: "1px solid var(--ink-200)",
            marginBottom: "14px",
          }}
        >
          {partner.partnerLogo && (
            <img
              src={partner.partnerLogo}
              alt={partnerLabel}
              style={{
                height: 32,
                maxWidth: 96,
                objectFit: "contain",
                flexShrink: 0,
                borderRadius: "6px",
              }}
            />
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--ink-900)" }}>
              Visa handled by {partnerLabel}
            </div>
            {partner.partnerPhone && (
              <div style={{ fontSize: "12px", color: "var(--ink-600)", marginTop: "2px" }}>
                {partner.partnerPhone}
              </div>
            )}
          </div>
        </div>

        <p style={{ margin: "0 0 16px", fontSize: "12px", color: "var(--ink-600)", lineHeight: 1.45 }}>
          Visa approval is decided by the embassy and is not guaranteed.
        </p>

        {success ? (
          <div
            style={{
              padding: "18px",
              borderRadius: "12px",
              background: "var(--success-tint)",
              border: "1px solid var(--success)",
              color: "var(--ink-900)",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "15px", color: "var(--success)", marginBottom: "6px" }}>
              Request sent!
            </div>
            <p style={{ margin: 0, fontSize: "13.5px", color: "var(--ink-700)", lineHeight: 1.5 }}>
              Thanks, {name.trim()}. Your visa help request for <strong>{trip?.title}</strong> has been shared with{" "}
              <strong>{partnerLabel}</strong> and our team will keep an eye on it.
            </p>
            <button
              type="button"
              onClick={closeModal}
              style={{
                marginTop: "14px",
                padding: "10px 20px",
                borderRadius: "10px",
                border: "none",
                background: "var(--brand-600)",
                color: "var(--brand-on)",
                fontWeight: 700,
                fontSize: "13.5px",
                cursor: "pointer",
              }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {/* Honeypot (hidden from real visitors) */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />

            <div>
              <label htmlFor="visa-trip" style={labelStyle}>Trip</label>
              <input id="visa-trip" type="text" value={trip?.title || ""} readOnly style={{ ...fieldStyle, background: "var(--surface-soft)", color: "var(--ink-700)" }} />
            </div>

            <div>
              <label htmlFor="visa-name" style={labelStyle}>Full name *</label>
              <input id="visa-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" style={fieldStyle} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <label htmlFor="visa-phone" style={labelStyle}>Phone *</label>
                <input id="visa-phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" style={fieldStyle} />
              </div>
              <div>
                <label htmlFor="visa-travellers" style={labelStyle}>Travellers *</label>
                <input id="visa-travellers" type="number" min={1} max={50} required value={travellers} onChange={(e) => setTravellers(e.target.value)} style={fieldStyle} />
              </div>
            </div>

            <div>
              <label htmlFor="visa-email" style={labelStyle}>Email *</label>
              <input id="visa-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={fieldStyle} />
            </div>

            {error && (
              <div style={{ padding: "9px 12px", borderRadius: "9px", background: "var(--error-tint)", color: "var(--error)", fontSize: "13px", fontWeight: 600 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                marginTop: "4px",
                width: "100%",
                minHeight: "46px",
                borderRadius: "12px",
                border: "none",
                background: "var(--brand-600)",
                color: "var(--brand-on)",
                fontFamily: "var(--inter)",
                fontWeight: 700,
                fontSize: "14.5px",
                cursor: submitting ? "wait" : "pointer",
                opacity: submitting ? 0.75 : 1,
              }}
            >
              {submitting ? "Sending…" : "Request visa help"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default VisaHelpModal;
