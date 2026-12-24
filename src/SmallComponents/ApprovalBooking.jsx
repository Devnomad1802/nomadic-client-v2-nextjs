"use client";

import { Dialog } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  useApplyToTripMutation,
  useMyApplicationsQuery,
  useWithdrawApplicationMutation,
} from "../services/JoinRequestApi";

/* ── Brand tokens (consistent with TripDetail / the rest of the site) ── */
const ACCENT = "#CF4A2C";
const ACCENT_DK = "#B53C20";
const INK = "#221C17";
const MUTE = "#726A5E";
const FAINT = "#9A9080";
const LINE = "#ECE6DD";
const CREAM = "#FBF8F3";
const DISPLAY = "'Playfair Display','Playfair',serif";
const BODY = "'Inter',sans-serif";

const STEPS = ["Let's meet", "Your journey", "Travel personality", "Final details"];

/**
 * useApprovalCta — single source of truth for the Request-to-Join / Book-Now CTA
 * on an approval-mode trip. Returns { isApproval, label, disabled, variant,
 * onClick, openModal } so every booking surface can render one consistent CTA.
 *
 * For instant trips it is a no-op: isApproval=false, and callers keep their
 * existing Book Now handler unchanged.
 */
export function useApprovalCta({ trip, isLoggedIn, onBookNow, onRequireLogin }) {
  const tripId = trip?._id || trip?.id;
  const isApproval = trip?.bookingMode === "approval";

  // Only the signed-in traveller's own applications; skipped otherwise.
  const { data } = useMyApplicationsQuery(undefined, { skip: !isApproval || !isLoggedIn });
  const [modalOpen, setModalOpen] = useState(false);

  const app = useMemo(() => {
    const rows = data?.data || [];
    return rows.find((r) => String(r.tripId) === String(tripId)) || null;
  }, [data, tripId]);

  if (!isApproval) {
    return { isApproval: false, label: "Book now", disabled: false, onClick: onBookNow, modalOpen, setModalOpen, app: null };
  }

  const openModal = () => {
    if (!isLoggedIn) { onRequireLogin?.(); return; }
    setModalOpen(true);
  };

  let label = "Request to Join";
  let disabled = false;
  let onClick = openModal;

  switch (app?.status) {
    case "pending":
      label = "Application under review"; disabled = true; onClick = undefined; break;
    case "call_scheduled":
      label = "Under review"; disabled = true; onClick = undefined; break;
    case "approved":
      if (app.cta === "book_now") { label = "You're invited — Book now"; onClick = onBookNow; }
      else { label = "Invitation expired — Request renewal"; onClick = openModal; }
      break;
    case "declined":
      label = "Request again"; onClick = openModal; break;
    case "expired":
      label = "Request renewal"; onClick = openModal; break;
    case "revoked":
      label = "Invitation unavailable"; disabled = true; onClick = undefined; break;
    case "withdrawn":
      label = "Request to Join"; onClick = openModal; break;
    case "booked":
      label = "View booking"; onClick = () => { window.location.href = "/profile"; }; break;
    default:
      label = "Request to Join"; onClick = openModal;
  }

  return { isApproval: true, label, disabled, onClick, openModal, modalOpen, setModalOpen, app };
}

/* ── data helpers ───────────────────────────────────────────────── */

// Trip batch fields are stored as JSON strings (or arrays). Parse defensively.
const parseArr = (v) => {
  if (Array.isArray(v)) return v;
  if (typeof v === "string" && v.trim()) { try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; } }
  return [];
};
const fmtDate = (s) => {
  if (!s) return "";
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? String(s) : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const inr = (n) => Math.round(Number(n) || 0).toLocaleString("en-IN");

// Build departure batches from a raw trip doc; never hardcoded.
function buildBatches(raw) {
  const starts = parseArr(raw?.selectDate);
  const ends = parseArr(raw?.endSelectDate);
  const seats = parseArr(raw?.numberOfSeats);
  const n = Math.max(starts.length, ends.length, seats.length);
  const out = [];
  for (let i = 0; i < n; i++) {
    const start = starts[i]?.BatchDate || starts[i]?.date || "";
    const end = ends[i]?.EndBatchDate || ends[i]?.date || "";
    const seatCount = Number(seats[i]?.batchSeats);
    if (!start && !end) continue;
    out.push({
      index: i,
      start,
      end,
      seats: Number.isFinite(seatCount) && seatCount > 0 ? seatCount : null,
      price: Number(raw?.price) || 0,
    });
  }
  return out;
}

/* ── style primitives ───────────────────────────────────────────── */
const sText = { fontFamily: BODY, color: INK };

function Field({ label, optional, children }) {
  return (
    <label style={{ display: "block", marginBottom: 16 }}>
      <span style={{ ...sText, display: "block", fontSize: 12.5, fontWeight: 600, marginBottom: 6, letterSpacing: ".01em" }}>
        {label}{optional && <span style={{ color: FAINT, fontWeight: 400 }}> · optional</span>}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%", boxSizing: "border-box", padding: "11px 13px", borderRadius: 11,
  border: `1px solid ${LINE}`, background: "#fff", font: `400 14.5px/1.4 ${BODY}`, color: INK, outline: "none",
};

function TextIn(props) {
  return <input {...props} style={{ ...inputStyle, ...(props.style || {}) }}
    onFocus={(e) => (e.target.style.borderColor = ACCENT)}
    onBlur={(e) => (e.target.style.borderColor = LINE)} />;
}
function AreaIn(props) {
  return <textarea {...props} rows={props.rows || 3} style={{ ...inputStyle, resize: "vertical", ...(props.style || {}) }}
    onFocus={(e) => (e.target.style.borderColor = ACCENT)}
    onBlur={(e) => (e.target.style.borderColor = LINE)} />;
}

// Radio-style selectable card.
function RadioCard({ selected, title, sub, onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left",
        padding: "13px 14px", marginBottom: 10, borderRadius: 13, cursor: "pointer",
        border: `1.5px solid ${selected ? ACCENT : LINE}`,
        background: selected ? "#FCEEE9" : "#fff", transition: "all .15s ease",
      }}>
      <span style={{
        width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
        border: `2px solid ${selected ? ACCENT : "#CBC3B8"}`, display: "grid", placeItems: "center",
      }}>
        {selected && <span style={{ width: 9, height: 9, borderRadius: "50%", background: ACCENT }} />}
      </span>
      <span>
        <span style={{ ...sText, display: "block", fontSize: 14.5, fontWeight: 600 }}>{title}</span>
        {sub && <span style={{ ...sText, display: "block", fontSize: 12.5, color: MUTE, marginTop: 1 }}>{sub}</span>}
      </span>
    </button>
  );
}

// Multi-select chip.
function Chip({ selected, label, onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{
        padding: "8px 14px", borderRadius: 999, cursor: "pointer", font: `500 13px/1 ${BODY}`,
        border: `1.5px solid ${selected ? ACCENT : LINE}`,
        background: selected ? ACCENT : "#fff", color: selected ? "#fff" : INK, transition: "all .15s ease",
      }}>
      {label}
    </button>
  );
}

/* ── question option sets ───────────────────────────────────────── */
const GROUP_TYPES = [
  { v: "solo", t: "Just me", s: "Travelling solo" },
  { v: "friend", t: "With a friend or partner", s: "Two of us" },
  { v: "group", t: "With a group", s: "A few of us" },
];
const GROUP_EXP = [
  { v: "first_time", t: "This would be my first time" },
  { v: "few_times", t: "I've done it a few times" },
  { v: "love", t: "I love group travel" },
];
const EXCITES = [
  "Meeting new people", "Exploring somewhere new", "Local culture and food",
  "Adventure and the outdoors", "Meaningful connections", "Taking a break from routine",
  "Trying something different",
];
const TRAVEL_STYLE = [
  { v: "adventurous", t: "Adventurous and spontaneous" },
  { v: "relaxed", t: "Relaxed and easygoing" },
  { v: "curious", t: "Curious and culturally driven" },
  { v: "mix", t: "A little bit of everything" },
];
const READINESS = [
  { v: "ready", t: "I'm ready to book" },
  { v: "few_days", t: "Within the next few days" },
  { v: "exploring", t: "I'm still exploring my options" },
];

/* ───────────────────────────────────────────────────────────────── *
 *  RequestToJoinModal — four-step traveller introduction.
 *  Replaces the old single-screen form. Same submit API; preferences
 *  travel inside `answers`. No payment, no seat hold.
 * ───────────────────────────────────────────────────────────────── */
// Answers are kept in this tab if the request has to wait for a fresh sign-in.
const draftKey = (tripId) => `ntJoinDraft:${tripId}`;
const readDraft = (tripId) => {
  try { return JSON.parse(sessionStorage.getItem(draftKey(tripId)) || "null"); } catch { return null; }
};
const saveDraft = (tripId, form) => { try { sessionStorage.setItem(draftKey(tripId), JSON.stringify(form)); } catch { /* ignore */ } };
const clearDraft = (tripId) => { try { sessionStorage.removeItem(draftKey(tripId)); } catch { /* ignore */ } };

// Turn a failed submit into a message the traveller can act on. Some failures
// (expired sign-in, rate limit, network) come back without a JSON message.
function submitErrorMessage(e) {
  if (e?.status === 401) return "Your sign-in has expired. Please sign in again to send your request. Your answers are kept.";
  if (e?.status === 429) return "Too many tries in a short time. Please wait about 10 minutes, then press Request to Join again. Your answers are kept.";
  if (e?.status === "FETCH_ERROR") return "We couldn't reach our server. Please check your connection and try again. Your answers are kept.";
  return e?.data?.message || e?.data?.error?.message ||
    "Could not submit your request. Please try again — your answers are saved.";
}

export function RequestToJoinModal({ open, onClose, onRequireLogin, trip, batchIndex = null, partySize = 1, bookingOption = "" }) {
  const tripId = trip?._id || trip?.id;
  const [needLogin, setNeedLogin] = useState(false);
  const user = useSelector((s) => s.global?.userDbData) || null;
  const [apply, { isLoading }] = useApplyToTripMutation();

  const batches = useMemo(() => buildBatches(trip), [trip]);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  const [touched, setTouched] = useState(false);

  // Single form object — preserved across Back/Continue; failed submit keeps it.
  const [form, setForm] = useState(null);

  // Seed once per open: prefill from profile, preselect a provided/only batch.
  useEffect(() => {
    if (!open) return;
    const preBatch = batchIndex != null && batches.some((b) => b.index === batchIndex)
      ? batchIndex
      : (batches.length === 1 ? batches[0].index : null);
    // One-time seed when the modal opens; guarded by `prev ||` so re-renders
    // never clobber in-progress edits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm((prev) => prev || readDraft(tripId) || {
      name: user?.name || "",
      email: user?.email || "",
      countryCode: "+91",
      phone: user?.phone || "",
      currentCity: "",
      batchIndex: preBatch,
      groupType: partySize > 1 ? "group" : "",
      travellerCount: partySize > 1 ? partySize : 1,
      groupExperience: "",
      excites: [],
      travelStyle: "",
      bookingReadiness: "",
      motivation: "",
      extraNotes: "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Reset transient UI when fully closed (keeps form only while open).
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => { setStep(0); setDone(false); setErr(""); setRef(""); setForm(null); setTouched(false); setNeedLogin(false); }, 200);
    return () => clearTimeout(t);
  }, [open]);

  if (!form) return <Dialog open={open} onClose={onClose} />; // nothing until seeded

  const set = (patch) => setForm((p) => ({ ...p, ...patch }));
  const toggleExcite = (label) =>
    set({ excites: form.excites.includes(label) ? form.excites.filter((x) => x !== label) : [...form.excites, label] });

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const phoneOk = form.phone.replace(/\D/g, "").length >= 7;
  const step1Ok = form.name.trim() && emailOk && phoneOk;
  const step2Ok = (batches.length === 0 || form.batchIndex != null) && !!form.groupType;

  const stepValid = (s) => (s === 0 ? step1Ok : s === 1 ? step2Ok : true);

  const next = () => {
    setTouched(true);
    if (!stepValid(step)) return;
    setErr(""); setTouched(false); setStep((s) => Math.min(3, s + 1));
  };
  const back = () => { setErr(""); setStep((s) => Math.max(0, s - 1)); };

  const submit = async () => {
    if (isLoading) return; // guard duplicate submit
    setErr(""); setNeedLogin(false);
    const travellerCount = form.groupType === "solo" ? 1 : Math.max(1, Number(form.travellerCount) || 1);
    try {
      const res = await apply({
        tripId,
        batchIndex: form.batchIndex ?? 0,
        partySize: travellerCount,
        bookingOption,
        contact: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() ? `${form.countryCode} ${form.phone.trim()}` : "",
        },
        answers: {
          currentCity: form.currentCity,
          groupType: form.groupType,
          travellerCount,
          groupExperience: form.groupExperience,
          excites: form.excites,
          travelStyle: form.travelStyle,
          bookingReadiness: form.bookingReadiness,
          motivation: form.motivation,
          extraNotes: form.extraNotes,
        },
      }).unwrap();
      setRef(res?.data?.id || res?.id || "");
      clearDraft(tripId);
      setDone(true);
    } catch (e) {
      if (e?.status === 401) { saveDraft(tripId, form); setNeedLogin(true); }
      setErr(submitErrorMessage(e));
    }
  };

  const selectedBatch = batches.find((b) => b.index === form.batchIndex) || null;
  const expName = trip?.title || "this experience";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
      PaperProps={{ sx: {
        borderRadius: { xs: 0, sm: "20px" }, m: { xs: 0, sm: 2 },
        width: { xs: "100%", sm: 560 }, maxWidth: "100%",
        height: { xs: "100%", sm: "auto" }, maxHeight: { xs: "100%", sm: "92vh" },
        display: "flex", flexDirection: "column", overflow: "hidden", background: "#fff",
      } }}>
      {done ? (
        <SuccessScreen expName={expName} batch={selectedBatch} reference={ref} onClose={onClose} />
      ) : (
        <>
          {/* Header: brand + experience summary + progress */}
          <div style={{ padding: "18px 22px 14px", borderBottom: `1px solid ${LINE}`, background: CREAM }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ font: `700 11px/1 ${BODY}`, letterSpacing: ".14em", color: ACCENT, textTransform: "uppercase" }}>
                  Nomadic Townies · Request to Join
                </div>
                <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 18, color: INK, marginTop: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {expName}
                </div>
                {selectedBatch && (
                  <div style={{ font: `400 12px/1.3 ${BODY}`, color: MUTE, marginTop: 2 }}>
                    {fmtDate(selectedBatch.start)}{selectedBatch.end ? ` – ${fmtDate(selectedBatch.end)}` : ""} · ₹{inr(selectedBatch.price)}
                  </div>
                )}
              </div>
              <button type="button" onClick={onClose} aria-label="Close"
                style={{ flexShrink: 0, width: 32, height: 32, borderRadius: "50%", border: `1px solid ${LINE}`, background: "#fff", color: MUTE, fontSize: 18, cursor: "pointer", lineHeight: 1 }}>
                ×
              </button>
            </div>
            {/* Progress */}
            <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
              {STEPS.map((label, i) => (
                <div key={label} style={{ flex: 1 }}>
                  <div style={{ height: 4, borderRadius: 2, background: i <= step ? ACCENT : "#E7E0D6", transition: "background .2s" }} />
                  <div style={{ font: `${i === step ? 600 : 400} 10.5px/1.3 ${BODY}`, color: i === step ? INK : FAINT, marginTop: 5, textAlign: "center", display: "block" }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scrollable body */}
          <div style={{ padding: "20px 22px", overflowY: "auto", flex: 1, WebkitOverflowScrolling: "touch" }}>
            {step === 0 && (
              <StepWrap heading="Every journey starts with a hello." sub="We'd love to get to know the person behind the adventure.">
                <Field label="Full name">
                  <TextIn value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Your name" />
                </Field>
                <Field label="Email address">
                  <TextIn type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@email.com" />
                </Field>
                <Field label="Phone number">
                  <div style={{ display: "flex", gap: 8 }}>
                    <select value={form.countryCode} onChange={(e) => set({ countryCode: e.target.value })}
                      style={{ ...inputStyle, width: 92, flexShrink: 0 }}>
                      {["+91", "+1", "+44", "+61", "+971", "+65"].map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <TextIn value={form.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="Phone number" inputMode="tel" />
                  </div>
                </Field>
                <Field label="Current city" optional>
                  <TextIn value={form.currentCity} onChange={(e) => set({ currentCity: e.target.value })} placeholder="Where are you based?" />
                </Field>
                {touched && !step1Ok && (
                  <p style={{ ...sText, color: ACCENT, fontSize: 12.5, margin: "4px 0 0" }}>
                    Please add your name, a valid email and phone number.
                  </p>
                )}
              </StepWrap>
            )}

            {step === 1 && (
              <StepWrap heading="Let's find your next adventure." sub="Tell us when you'd like to travel and who's coming along.">
                <div style={{ ...sText, fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Choose a departure</div>
                {batches.length === 0 ? (
                  <div style={{ ...sText, fontSize: 13, color: MUTE, background: CREAM, border: `1px solid ${LINE}`, borderRadius: 12, padding: 14, marginBottom: 18 }}>
                    Exact dates for {expName} are shared once your request is reviewed.
                  </div>
                ) : (
                  <div style={{ marginBottom: 18 }}>
                    {batches.map((b) => {
                      const sel = form.batchIndex === b.index;
                      return (
                        <button key={b.index} type="button" onClick={() => set({ batchIndex: b.index })}
                          style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", textAlign: "left",
                            padding: "13px 15px", marginBottom: 10, borderRadius: 13, cursor: "pointer",
                            border: `1.5px solid ${sel ? ACCENT : LINE}`, background: sel ? "#FCEEE9" : "#fff", transition: "all .15s",
                          }}>
                          <span>
                            <span style={{ ...sText, display: "block", fontSize: 14.5, fontWeight: 600 }}>
                              {fmtDate(b.start)}{b.end ? ` – ${fmtDate(b.end)}` : ""}
                            </span>
                            {b.seats != null && <span style={{ ...sText, display: "block", fontSize: 12, color: MUTE, marginTop: 2 }}>{b.seats} seats</span>}
                          </span>
                          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 16, color: INK }}>₹{inr(b.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div style={{ ...sText, fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Who’s joining the adventure?</div>
                {GROUP_TYPES.map((g) => (
                  <RadioCard key={g.v} selected={form.groupType === g.v} title={g.t} sub={g.s}
                    onClick={() => set({ groupType: g.v, travellerCount: g.v === "solo" ? 1 : Math.max(2, form.travellerCount) })} />
                ))}
                {(form.groupType === "friend" || form.groupType === "group") && (
                  <Field label="How many of you?">
                    <TextIn type="number" min={2} max={50} value={form.travellerCount}
                      onChange={(e) => set({ travellerCount: Math.max(2, Math.min(50, Number(e.target.value) || 2)) })} style={{ width: 120 }} />
                  </Field>
                )}
                {touched && !step2Ok && (
                  <p style={{ ...sText, color: ACCENT, fontSize: 12.5, margin: "4px 0 0" }}>
                    Please pick a departure and who’s joining.
                  </p>
                )}
              </StepWrap>
            )}

            {step === 2 && (
              <StepWrap heading="What's your kind of adventure?" sub="Every traveller is different. We'd love to know what makes a journey special for you.">
                <div style={{ ...sText, fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Have you travelled with a group of new people before?</div>
                {GROUP_EXP.map((o) => (
                  <RadioCard key={o.v} selected={form.groupExperience === o.v} title={o.t} onClick={() => set({ groupExperience: o.v })} />
                ))}
                <div style={{ ...sText, fontSize: 14, fontWeight: 600, margin: "18px 0 10px" }}>What excites you most about this experience?</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 6 }}>
                  {EXCITES.map((label) => (
                    <Chip key={label} label={label} selected={form.excites.includes(label)} onClick={() => toggleExcite(label)} />
                  ))}
                </div>
                <div style={{ ...sText, fontSize: 14, fontWeight: 600, margin: "18px 0 10px" }}>How would you describe your travel style?</div>
                {TRAVEL_STYLE.map((o) => (
                  <RadioCard key={o.v} selected={form.travelStyle === o.v} title={o.t} onClick={() => set({ travelStyle: o.v })} />
                ))}
              </StepWrap>
            )}

            {step === 3 && (
              <StepWrap heading="One last thing before we go." sub="We're bringing together people who love discovering the world differently.">
                <div style={{ ...sText, fontSize: 14, fontWeight: 600, marginBottom: 10 }}>If your request is approved, when would you be ready to book?</div>
                {READINESS.map((o) => (
                  <RadioCard key={o.v} selected={form.bookingReadiness === o.v} title={o.t} onClick={() => set({ bookingReadiness: o.v })} />
                ))}
                <Field label="What made you want to join this experience?" optional>
                  <AreaIn value={form.motivation} onChange={(e) => set({ motivation: e.target.value.slice(0, 1000) })}
                    placeholder="Tell us a little about what drew you to this journey." />
                </Field>
                <Field label="Anything else you'd like us to know?" optional>
                  <AreaIn value={form.extraNotes} onChange={(e) => set({ extraNotes: e.target.value.slice(0, 1000) })} />
                </Field>
                <div style={{ ...sText, fontSize: 12, color: MUTE, background: CREAM, border: `1px solid ${LINE}`, borderRadius: 12, padding: 13 }}>
                  Submitting a request does not confirm your booking. Once your request has been reviewed, we’ll share the next steps with you.
                  <br />
                  <a href="/privacy-policy" target="_blank" rel="noreferrer" style={{ color: ACCENT, textDecoration: "underline" }}>Privacy Policy</a>
                </div>
                {err && <p style={{ ...sText, color: "#C2311A", fontSize: 13, margin: "12px 0 0", fontWeight: 500 }}>{err}</p>}
              </StepWrap>
            )}
          </div>

          {/* Sticky footer */}
          <div style={{ padding: "14px 22px", borderTop: `1px solid ${LINE}`, display: "flex", gap: 12, background: "#fff" }}>
            {step > 0 && (
              <button type="button" onClick={back}
                style={{ padding: "12px 20px", borderRadius: 12, border: `1.5px solid ${LINE}`, background: "#fff", color: INK, font: `600 14px ${BODY}`, cursor: "pointer" }}>
                Back
              </button>
            )}
            {step < 3 ? (
              <button type="button" onClick={next}
                style={{ flex: 1, padding: "12px 20px", borderRadius: 12, border: "none", background: ACCENT, color: "#fff", font: `700 14px ${BODY}`, cursor: "pointer", opacity: stepValid(step) ? 1 : 0.55 }}>
                Continue
              </button>
            ) : needLogin ? (
              <button type="button" onClick={() => { onClose?.(); onRequireLogin?.(); }}
                style={{ flex: 1, padding: "12px 20px", borderRadius: 12, border: "none", background: ACCENT, color: "#fff", font: `700 14px ${BODY}`, cursor: "pointer" }}>
                Sign in again
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={isLoading}
                onMouseOver={(e) => !isLoading && (e.currentTarget.style.background = ACCENT_DK)}
                onMouseOut={(e) => (e.currentTarget.style.background = ACCENT)}
                style={{ flex: 1, padding: "12px 20px", borderRadius: 12, border: "none", background: ACCENT, color: "#fff", font: `700 14px ${BODY}`, cursor: isLoading ? "default" : "pointer", opacity: isLoading ? 0.7 : 1 }}>
                {isLoading ? "Sending…" : "Request to Join"}
              </button>
            )}
          </div>
        </>
      )}
    </Dialog>
  );
}

function StepWrap({ heading, sub, children }) {
  return (
    <div style={{ textAlign: "left" }}>
      <h2 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 22, lineHeight: 1.2, color: INK, margin: "0 0 6px", textWrap: "balance" }}>{heading}</h2>
      <p style={{ font: `400 13.5px/1.5 ${BODY}`, color: MUTE, margin: "0 0 22px" }}>{sub}</p>
      {children}
    </div>
  );
}

function SuccessScreen({ expName, batch, reference, onClose }) {
  return (
    <div style={{ padding: "40px 28px", textAlign: "center", background: CREAM, minHeight: 360, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#FCEEE9", border: `1.5px solid ${ACCENT}`, display: "grid", placeItems: "center", margin: "0 auto 18px", color: ACCENT, fontSize: 26 }}>✓</div>
      <h2 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 25, lineHeight: 1.2, color: INK, margin: "0 0 10px" }}>
        Good journeys begin with good people.
      </h2>
      <p style={{ font: `400 14px/1.6 ${BODY}`, color: MUTE, margin: "0 auto 20px", maxWidth: 380 }}>
        We’ve received your request to join. We’ll be in touch with the next steps once your request has been reviewed.
      </p>
      <div style={{ background: "#fff", border: `1px solid ${LINE}`, borderRadius: 14, padding: "14px 16px", textAlign: "left", maxWidth: 360, margin: "0 auto 22px", width: "100%", boxSizing: "border-box" }}>
        <Row label="Experience" value={expName} />
        {batch && <Row label="Departure" value={`${fmtDate(batch.start)}${batch.end ? ` – ${fmtDate(batch.end)}` : ""}`} />}
        {reference && <Row label="Reference" value={reference} mono />}
      </div>
      <button type="button" onClick={onClose}
        style={{ padding: "12px 26px", borderRadius: 12, border: "none", background: ACCENT, color: "#fff", font: `700 14px ${BODY}`, cursor: "pointer", margin: "0 auto" }}>
        Back to Experience
      </button>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "4px 0" }}>
      <span style={{ font: `400 12.5px ${BODY}`, color: FAINT }}>{label}</span>
      <span style={{ font: `600 12.5px ${BODY}`, color: INK, textAlign: "right", fontFamily: mono ? "monospace" : BODY, wordBreak: "break-all" }}>{value}</span>
    </div>
  );
}

export { useWithdrawApplicationMutation };
