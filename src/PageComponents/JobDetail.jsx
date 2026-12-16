"use client";

import { useMemo, useState } from "react";
import {
  Box, Container, Typography, Grid, Dialog, DialogTitle, DialogContent, TextField, MenuItem,
  FormControlLabel, Checkbox, CircularProgress, IconButton, Alert, Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import Link from "next/link";
import Footer from "../Component/Footer";
import { baseUrl } from "../utils/api";

// Claude Design "JobDetail" board tokens.
const RUST = "#CF4A2C", RUSTD = "#B83F23", INK = "#3C3228", BODY = "#5A5247", SUB = "#726A5E";
const PAGE = "#FFFDF9", HEADER_BG = "#FBF6EE", L1 = "#F1EADD", L3 = "#D8CFC0";
const GREEN_BG = "#E4F4EA", GREEN = "#2E7D4F", TYPE_BG = "#F4EEE4", BLUE_BG = "#EAF1F6", BLUE = "#3D6B8A", PEACH = "#FDF3EE";
const HEAD = "var(--playfair), Georgia, serif";
// Exact values — must match the server's EXPERIENCE_OPTIONS (membership-validated).
const EXPERIENCE = ["Fresher — No prior experience", "Less than 1 year", "1–3 years", "3–5 years", "5+ years"];
const CONTACT = "hello@nomadictownies.com";

// The global MUI theme sets palette.text.primary = #fff (a dark-era leftover),
// which renders input text, the selected dropdown value, and menu options WHITE.
// Against the form's white inputs and the default white menu Paper that makes
// them invisible. These scoped overrides force readable brand ink everywhere a
// value or option appears, with visible placeholder / hover / focus / selected
// / disabled states — without touching the global theme (other pages unchanged).
const FIELD_SX = {
  "& .MuiOutlinedInput-root": { borderRadius: "12px", background: "#fff", color: INK },
  "& .MuiOutlinedInput-input, & .MuiSelect-select": { color: INK, WebkitTextFillColor: INK },
  "& .MuiInputBase-input::placeholder, & textarea::placeholder": { color: SUB, opacity: 1 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: L3 },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#B9AE9C" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: RUST },
  "& .Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: "#d32f2f" },
};
// Dropdown menu surface: white Paper with readable ink options and clear states.
// MUI v9 styles the Menu's Paper via slotProps.paper (PaperProps is deprecated
// and leaks to the DOM).
const MENU_PROPS = {
  slotProps: {
    paper: {
      sx: {
        background: "#fff",
        border: `1px solid ${L1}`,
        boxShadow: "0 8px 28px -12px rgba(34,28,23,0.3)",
        "& .MuiMenuItem-root": { color: INK, fontSize: 14 },
        "& .MuiMenuItem-root:hover": { background: HEADER_BG },
        "& .MuiMenuItem-root.Mui-selected": { background: PEACH },
        "& .MuiMenuItem-root.Mui-selected:hover": { background: "#F6E4DC" },
        "& .MuiMenuItem-root.Mui-disabled": { color: SUB, opacity: 1 },
      },
    },
  },
};

const Ico = ({ s = 17, sw = 1.8, stroke = "currentColor", children }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const GlobeI = (p) => <Ico {...p}><circle cx="12" cy="12" r="9" /><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></Ico>;
const BagI = (p) => <Ico {...p}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></Ico>;
const ClockI = (p) => <Ico {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Ico>;
const ChartI = (p) => <Ico {...p}><path d="M4 19h16M7 15l3-6 4 4 3-7" /></Ico>;
const BackI = (p) => <Ico {...p} s={16} sw={2}><path d="M19 12H5M11 18l-6-6 6-6" /></Ico>;
const MailI = (p) => <Ico {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Ico>;
const CheckI = (p) => <Ico {...p} sw={2.2}><path d="M20 6 9 17l-5-5" /></Ico>;

const SectionTitle = ({ children }) => <Typography component="h2" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 23, md: 28 }, color: INK }}>{children}</Typography>;
const BulletList = ({ items, ring }) => items?.length ? (
  <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
    {items.map((it, i) => (
      <Box component="li" key={i} sx={{ display: "flex", gap: "12px", fontSize: 16, lineHeight: 1.7, color: BODY }}>
        <Box sx={{ flexShrink: 0, width: 7, height: 7, borderRadius: "999px", background: ring ? "transparent" : RUST, border: ring ? `1.5px solid ${RUST}` : "none", boxSizing: "border-box", mt: "10px" }} />
        <span>{it}</span>
      </Box>
    ))}
  </Box>
) : null;

export default function JobDetail({ job }) {
  const [open, setOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const isOpen = useMemo(() => job.status === "published" && (!job.applicationDeadline || new Date() <= new Date(job.applicationDeadline)), [job]);
  const emailApply = job.applicationMethod === "email" || job.applicationMethod === "both";
  const formApply = (job.applicationMethod === "form" || job.applicationMethod === "both") && isOpen;
  const mailto = `mailto:${job.applicationEmail || CONTACT}?subject=${encodeURIComponent(`${job.title} — Application`)}`;
  const meta = [[GlobeI, job.location], [BagI, job.employmentType], [ClockI, job.workSchedule], [ChartI, job.experience]].filter(([, v]) => v);
  const facts = [["Team", job.department], ["Location", job.location], ["Engagement", job.employmentType], ["Schedule", job.workSchedule], ["Experience", job.experience], ["Openings", job.openings > 1 ? `${job.openings}` : null], ["Compensation", job.salary]].filter(([, v]) => v);

  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); setShared(true); } catch {} };

  return (
    <Box sx={{ background: PAGE, fontFamily: "Inter, system-ui, sans-serif", color: BODY, textAlign: "left", "& h1, & h2, & h3, & p, & li, & dt, & dd": { textAlign: "left" } }}>
      {/* Header */}
      <Box component="section" sx={{ background: HEADER_BG, borderBottom: `1px solid ${L1}` }}>
        <Container maxWidth={false} sx={{ maxWidth: "1296px !important", px: { xs: "20px", md: "48px" }, pt: { xs: "8px", md: "16px" }, pb: { xs: "32px", md: "48px" }, display: "flex", flexDirection: "column", gap: "22px" }}>
          <Box component="nav" aria-label="Breadcrumb" sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", fontSize: 14, fontWeight: 500 }}>
            <Box component={Link} href="/careers" sx={{ display: "inline-flex", alignItems: "center", gap: "6px", color: RUSTD, textDecoration: "none", minHeight: 44 }}><BackI />Back to Careers</Box>
            <Box sx={{ display: { xs: "none", md: "inline" }, color: "#A89C8A" }}>·</Box>
            <Box component="a" href="https://www.nomadictownies.com/" sx={{ display: { xs: "none", md: "inline" }, color: SUB, textDecoration: "none" }}>Home</Box>
            <Box sx={{ display: { xs: "none", md: "inline" }, color: "#A89C8A" }}>/</Box>
            <Box component={Link} href="/careers" sx={{ display: { xs: "none", md: "inline" }, color: SUB, textDecoration: "none" }}>Careers</Box>
            <Box sx={{ display: { xs: "none", md: "inline" }, color: "#A89C8A" }}>/</Box>
            <Box sx={{ display: { xs: "none", md: "inline" }, color: INK }}>{job.title}</Box>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "20px" }}>
            <Box sx={{ flex: "1 1 600px", minWidth: 0, display: "flex", flexDirection: "column", gap: "14px" }}>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <Pill bg={isOpen ? GREEN_BG : TYPE_BG} color={isOpen ? GREEN : BODY}>● {isOpen ? "Open for applications" : "Closed"}</Pill>
                {job.employmentType ? <Pill bg={TYPE_BG} color={BODY}>{job.employmentType}</Pill> : null}
                {job.openings > 1 ? <Pill bg={BLUE_BG} color={BLUE}>Multiple openings</Pill> : null}
              </Box>
              {job.department ? <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: RUSTD }}>{job.department}</Typography> : null}
              <Typography component="h1" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 34, md: 52 }, lineHeight: 1.1, fontWeight: 700, letterSpacing: "-0.015em", color: INK }}>{job.title}</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px 20px", fontSize: 15, fontWeight: 500, color: SUB }}>
                {meta.map(([I, v], i) => <Box key={i} sx={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><I />{v}</Box>)}
              </Box>
            </Box>
            <Box component="button" onClick={share} sx={{ display: "inline-flex", alignItems: "center", gap: "8px", height: 44, px: "18px", borderRadius: "32px", border: `1px solid ${L3}`, background: "#fff", color: INK, fontFamily: "Inter", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              <Ico s={16} sw={1.9}><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" /></Ico>{shared ? "Link copied" : "Share Job"}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Body + sticky aside */}
      <Container maxWidth={false} sx={{ maxWidth: "1296px !important", px: { xs: "20px", md: "48px" }, py: { xs: "40px", md: "72px" }, display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "40px 64px" }}>
        <Box component="article" sx={{ flex: "999 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: "44px" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <SectionTitle>About the opportunity</SectionTitle>
            {job.summary ? <Typography sx={{ m: 0, fontSize: { xs: 19, md: 22 }, lineHeight: 1.6, color: INK, fontFamily: HEAD, fontStyle: "italic" }}>{job.summary}</Typography> : null}
            {job.description ? <Typography sx={{ m: 0, fontSize: 16, lineHeight: 1.7, color: BODY, whiteSpace: "pre-line" }}>{job.description}</Typography> : null}
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <SectionTitle>What you'll do</SectionTitle>
            <BulletList items={job.responsibilities} />
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <SectionTitle>What we're looking for</SectionTitle>
            <BulletList items={job.requirements} />
          </Box>

          {job.goodToHave?.length ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <SectionTitle>Good to have</SectionTitle>
              <BulletList items={job.goodToHave} ring />
            </Box>
          ) : null}

          {job.benefits?.length ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <SectionTitle>Why collaborate with Nomadic Townies?</SectionTitle>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
                {job.benefits.map((b, i) => (
                  <Box key={i} sx={{ display: "flex", gap: "12px", alignItems: "flex-start", background: "#fff", border: `1px solid ${L1}`, borderRadius: "14px", p: "14px 16px", fontSize: 15, lineHeight: 1.55, color: BODY }}>
                    <Box sx={{ flexShrink: 0, mt: "3px" }}><CheckI s={18} stroke={GREEN} /></Box><span>{b}</span>
                  </Box>
                ))}
              </Box>
            </Box>
          ) : null}

          {job.salary ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <SectionTitle>Engagement details</SectionTitle>
              <Box sx={{ display: "flex", gap: "14px", alignItems: "flex-start", background: BLUE_BG, border: "1px solid #C3D6E4", borderRadius: "16px", p: "18px 20px", fontSize: 15, lineHeight: 1.65, color: INK }}>
                <Box sx={{ flexShrink: 0, mt: "2px" }}><Ico s={22} sw={1.9} stroke={BLUE}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Ico></Box>
                <span>{job.salary}</span>
              </Box>
            </Box>
          ) : null}

          <Box sx={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <SectionTitle>How to apply</SectionTitle>
            <Typography sx={{ m: 0, fontSize: 16, lineHeight: 1.7, color: BODY }}>Interested in becoming part of what we're building? Apply through this page — it takes three things:</Typography>
            <Box component="ol" sx={{ listStyle: "none", p: 0, m: "0 0 0 15px", display: "flex", flexDirection: "column", borderLeft: `2px solid #F6E4DC` }}>
              {[["Your details", "Name, contact information and where you're based.", true], ["Your CV or professional profile", "Upload a CV, or share a LinkedIn or portfolio link.", false], ["A brief introduction", "Tell us why this opportunity interests you.", false]].map(([t, d, filled], i) => (
                <Box component="li" key={i} sx={{ position: "relative", pl: "32px", pb: i < 2 ? "20px" : 0 }}>
                  <Box sx={{ position: "absolute", left: -16, top: 0, width: 30, height: 30, borderRadius: "999px", background: filled ? RUST : "#fff", border: filled ? "none" : `2px solid ${RUST}`, color: filled ? "#fff" : RUSTD, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>{i + 1}</Box>
                  <Box component="b" sx={{ color: INK }}>{t}</Box><br /><Box component="span" sx={{ fontSize: 15, color: BODY }}>{d}</Box>
                </Box>
              ))}
            </Box>
            {emailApply && <Typography sx={{ m: 0, fontSize: 15, color: BODY }}>Prefer email? Write to <Box component="a" href={mailto} sx={{ color: RUSTD, fontWeight: 600 }}>{job.applicationEmail || CONTACT}</Box>.</Typography>}
          </Box>
        </Box>

        {/* Sticky aside */}
        <Box component="aside" aria-label="Apply for this role" sx={{ flex: "1 1 340px", maxWidth: { md: 400 }, position: { md: "sticky" }, top: { md: 24 }, background: "#fff", borderRadius: "20px", boxShadow: "0 4px 20px #0000001a, 0 1px 4px #0000000f", p: "28px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "20px" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: RUSTD }}>Role summary</Typography>
            <Typography sx={{ fontFamily: HEAD, fontSize: 22, fontWeight: 700, color: INK, lineHeight: 1.25 }}>{job.title}</Typography>
          </Box>
          <Box component="dl" sx={{ m: 0, display: "flex", flexDirection: "column", fontSize: 14, borderBottom: `1px solid ${L1}` }}>
            {facts.map(([k, v]) => (
              <Box key={k} sx={{ display: "flex", alignItems: "baseline", gap: "16px", py: "11px", borderTop: `1px solid ${L1}` }}>
                <Box component="dt" sx={{ color: SUB, flex: "0 0 96px" }}>{k}</Box>
                <Box component="dd" sx={{ m: 0, fontWeight: 600, color: INK, flex: 1, minWidth: 0, textAlign: "left", overflowWrap: "anywhere" }}>{v}</Box>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {formApply && <Box component="button" onClick={() => setOpen(true)} sx={{ cursor: "pointer", border: "none", display: "flex", alignItems: "center", justifyContent: "center", height: 52, borderRadius: "32px", background: RUST, color: "#fff", fontSize: 16, fontWeight: 600, fontFamily: "Inter", boxShadow: "0 4px 14px rgba(205,72,42,0.35)" }}>Apply Now</Box>}
            {emailApply && isOpen && <Box component="a" href={mailto} sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: 48, borderRadius: "32px", border: `1.5px solid ${RUST}`, background: HEADER_BG, color: RUSTD, fontSize: 15, fontWeight: 600, textDecoration: "none", boxSizing: "border-box" }}><MailI />Apply via Email</Box>}
            {!isOpen && <Box component={Link} href="/careers" sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: 48, borderRadius: "32px", border: `1.5px solid ${RUST}`, background: HEADER_BG, color: RUSTD, fontSize: 15, fontWeight: 600, textDecoration: "none" }}>View all roles</Box>}
          </Box>
          <Typography sx={{ m: 0, fontSize: 13, lineHeight: 1.5, color: SUB, textAlign: "center" }}>
            {isOpen ? "No account needed · CV (PDF or DOCX, up to 5 MB) or a profile link" : "This role is no longer accepting applications."}
          </Typography>
        </Box>
      </Container>

      {/* Mobile sticky bar */}
      {formApply && (
        <Box sx={{ display: { xs: "flex", md: "none" }, position: "sticky", bottom: 0, zIndex: 2, background: "rgba(255,253,249,0.97)", borderTop: `1px solid #E6DDCF`, p: "12px 20px 16px", alignItems: "center", gap: "12px", boxShadow: "0 -6px 16px -8px #221c172e" }}>
          <Box sx={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.35 }}>
            <Box component="b" sx={{ color: INK, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{job.title}</Box>
            <Box component="span" sx={{ color: SUB }}>{[job.location, job.employmentType].filter(Boolean).join(" · ")}</Box>
          </Box>
          <Box component="button" onClick={() => setOpen(true)} sx={{ cursor: "pointer", border: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", height: 48, px: 3, borderRadius: "32px", background: RUST, color: "#fff", fontSize: 15, fontWeight: 600, fontFamily: "Inter" }}>Apply Now</Box>
        </Box>
      )}

      {formApply && <ApplyDialog job={job} open={open} onClose={() => setOpen(false)} />}
      <Footer />
    </Box>
  );
}

const Pill = ({ bg, color, children }) => (
  <Box sx={{ display: "inline-flex", alignItems: "center", height: 26, px: "10px", borderRadius: "999px", background: bg, color, fontSize: 12, fontWeight: 600 }}>{children}</Box>
);

function ApplyDialog({ job, open, onClose }) {
  const empty = { fullName: "", email: "", phone: "", location: "", experience: "", linkedin: "", portfolio: "", intro: "" };
  const [f, setF] = useState(empty);
  const [resume, setResume] = useState(null);
  const [consent, setConsent] = useState(false);
  const [answers, setAnswers] = useState({});
  const [errs, setErrs] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);
  const [serverErr, setServerErr] = useState("");
  const [copied, setCopied] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!f.fullName.trim()) e.fullName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Valid email required";
    if (resume) { if (!/\.(pdf|docx)$/i.test(resume.name)) e.resume = "PDF or DOCX only"; else if (resume.size > 5 * 1024 * 1024) e.resume = "Max 5 MB"; }
    if (f.linkedin && !/^https?:\/\//i.test(f.linkedin)) e.linkedin = "Must start with http(s)://";
    if (f.portfolio && !/^https?:\/\//i.test(f.portfolio)) e.portfolio = "Must start with http(s)://";
    if (!resume && !f.linkedin.trim() && !f.portfolio.trim()) e.profile = "Add a CV, a LinkedIn profile, or a portfolio/website";
    if (f.intro.length > 2000) e.intro = "Max 2000 characters";
    // Relevant experience: required when the role demands it; always must be a
    // known option when present (mirrors the server). Fresher is a valid choice.
    if (job.requireExperience && !f.experience) e.experience = "Please select your relevant experience";
    else if (f.experience && !EXPERIENCE.includes(f.experience)) e.experience = "Select a valid experience option";
    if (!consent) e.consent = "Consent is required";
    (job.screeningQuestions || []).forEach((q) => { if (q.required && !String(answers[q.question] || "").trim()) e[`q:${q.question}`] = "Required"; });
    setErrs(e); return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerErr(""); if (!validate()) return; setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      fd.append("consent", "true");
      if (resume) fd.append("resume", resume);
      const sa = (job.screeningQuestions || []).map((q) => ({ question: q.question, answer: answers[q.question] || "" }));
      if (sa.length) fd.append("screeningAnswers", JSON.stringify(sa));
      const res = await fetch(`${baseUrl}/careers/jobs/${job.slug}/apply`, { method: "POST", body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { setServerErr(j?.message || "Could not submit. Please try again."); setErrs(j?.errors || {}); return; }
      setDone(j);
    } catch { setServerErr("Network error — your details are kept, please retry."); }
    finally { setSubmitting(false); }
  };
  const copyRef = async () => { try { await navigator.clipboard.writeText(done.reference); setCopied(true); } catch {} };

  // Explicit always-visible label above the input (the app's global CSS hides MUI
  // floating labels, so we don't use the `label` prop).
  const field = (name, label, opts = {}) => (
    <Box>
      <Box component="label" sx={{ display: "block", textAlign: "left", fontSize: 14, fontWeight: 600, color: INK, mb: 0.75 }}>
        {label}{opts.req ? <Box component="span" sx={{ color: "#C0392B" }}> *</Box> : null}
        {opts.optional ? <Box component="span" sx={{ fontWeight: 400, color: SUB }}> (optional)</Box> : null}
      </Box>
      <TextField fullWidth size="small" placeholder={opts.ph || ""} value={f[name]} onChange={set(name)} error={!!errs[name]} helperText={errs[name] || opts.helper || ""}
        multiline={opts.multiline} minRows={opts.multiline ? 4 : undefined} type={opts.type || "text"} select={opts.select}
        slotProps={{ ...(opts.select ? { select: { displayEmpty: true, MenuProps: MENU_PROPS } } : {}), ...(opts.maxLength ? { htmlInput: { maxLength: opts.maxLength } } : {}) }}
        sx={FIELD_SX}>
        {opts.select ? [<MenuItem key="_" value="" disabled sx={{ fontSize: 14, color: SUB }}>Select…</MenuItem>, ...opts.options.map((o) => <MenuItem key={o} value={o} sx={{ fontSize: 14, color: INK }}>{o}</MenuItem>)] : null}
      </TextField>
    </Box>
  );

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: "20px", "& label": { textAlign: "left" } } } }}>
      <DialogTitle sx={{ fontFamily: HEAD, fontWeight: 700, color: INK, pr: 6 }}>
        {done ? "You're one step closer." : `Apply — ${job.title}`}
        <IconButton onClick={onClose} sx={{ position: "absolute", right: 10, top: 10 }} disabled={submitting}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {done ? (
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Typography sx={{ fontFamily: "Inter", fontSize: 15.5, color: BODY, mb: 2 }}>Thank you for applying for <b>{done.jobTitle || job.title}</b>. We've received your application.</Typography>
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, background: HEADER_BG, border: `1px solid ${L1}`, borderRadius: "12px", px: 2, py: 1, mb: 1.5 }}>
              <Typography sx={{ fontFamily: "Inter", fontSize: 15, color: INK, fontWeight: 700 }}>{done.reference}</Typography>
              <IconButton size="small" onClick={copyRef}><ContentCopyIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>
            {copied && <Typography sx={{ fontSize: 12, color: RUST, mb: 1 }}>Copied</Typography>}
            <Typography sx={{ fontFamily: "Inter", fontSize: 13, color: BODY }}>Submitted {done.submittedAt ? new Date(done.submittedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST" : ""}</Typography>
            <Typography sx={{ fontFamily: "Inter", fontSize: 13, color: done.acknowledgmentEmail === "sent" ? GREEN : BODY, mt: 0.5 }}>{done.acknowledgmentEmail === "sent" ? "A confirmation email has been sent to you." : "We'll email your confirmation shortly."}</Typography>
            <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", mt: 3 }}>
              <Box component={Link} href="/careers" sx={{ textDecoration: "none", display: "inline-flex", alignItems: "center", height: 44, px: 3, borderRadius: "32px", border: `1.5px solid ${RUST}`, color: RUSTD, fontWeight: 600, fontSize: 14 }}>Back to Careers</Box>
              <Box component="button" onClick={onClose} sx={{ cursor: "pointer", border: "none", display: "inline-flex", alignItems: "center", height: 44, px: 3, borderRadius: "32px", background: RUST, color: "#fff", fontWeight: 600, fontSize: 14 }}>Close</Box>
            </Box>
          </Box>
        ) : (
          <Grid container spacing={2} sx={{ pt: 1 }}>
            {serverErr && <Grid size={12}><Alert severity="error">{serverErr}</Alert></Grid>}
            {errs.profile && <Grid size={12}><Alert severity="warning">{errs.profile}</Alert></Grid>}
            <Grid size={{ xs: 12, sm: 6 }}>{field("fullName", "Full name", { req: true, ph: "Your full name" })}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{field("email", "Email address", { req: true, type: "email", ph: "you@example.com" })}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{field("phone", "Phone number", { ph: "10-digit mobile" })}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{field("location", "Current location", { ph: "City, State" })}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{field("experience", "Relevant experience", { select: true, options: EXPERIENCE, req: !!job.requireExperience })}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{field("linkedin", "LinkedIn profile", { optional: true, ph: "linkedin.com/in/…" })}</Grid>
            <Grid size={12}>{field("portfolio", "Portfolio or website", { optional: true, ph: "https://" })}</Grid>
            <Grid size={12}>{field("intro", "Brief introduction — why this opportunity?", { req: true, multiline: true, maxLength: 2000, ph: "A few lines about you and your interest in this opportunity.", helper: `${f.intro.length} / 2000` })}</Grid>
            {(job.screeningQuestions || []).map((q) => (
              <Grid size={12} key={q.question}>
                <Box component="label" sx={{ display: "block", textAlign: "left", fontSize: 14, fontWeight: 600, color: INK, mb: 0.75 }}>{q.question}{q.required ? <Box component="span" sx={{ color: "#C0392B" }}> *</Box> : null}</Box>
                <TextField fullWidth size="small" value={answers[q.question] || ""} onChange={(e) => setAnswers((s) => ({ ...s, [q.question]: e.target.value }))} error={!!errs[`q:${q.question}`]} helperText={errs[`q:${q.question}`] || ""} multiline minRows={2} sx={FIELD_SX} />
              </Grid>
            ))}
            <Grid size={12}>
              <Box component="label" sx={{ display: "flex", alignItems: "center", gap: 1, border: `1px solid ${errs.resume ? "#d32f2f" : L3}`, color: INK, borderRadius: "12px", px: 2, py: 1.2, cursor: "pointer", fontSize: 14 }}>
                <UploadFileIcon sx={{ fontSize: 18 }} />{resume ? resume.name : "Upload CV — PDF/DOCX ≤5 MB (optional if LinkedIn/portfolio given)"}
                <input hidden type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => { setResume(e.target.files?.[0] || null); setErrs((s) => ({ ...s, resume: "", profile: "" })); }} />
              </Box>
              {resume && <Box component="button" onClick={() => setResume(null)} sx={{ cursor: "pointer", border: "none", background: "none", color: BODY, fontSize: 13, mt: 0.5 }}>Remove file</Box>}
              {errs.resume && <Typography sx={{ color: "#d32f2f", fontSize: 12, mt: 0.5, ml: 1 }}>{errs.resume}</Typography>}
            </Grid>
            <Grid size={12}>
              <FormControlLabel control={<Checkbox checked={consent} onChange={(e) => setConsent(e.target.checked)} sx={{ color: RUST, "&.Mui-checked": { color: RUST } }} />} label={<Typography sx={{ fontSize: 13.5, color: BODY }}>I consent to Nomadic Townies processing my details for recruitment, per the <Link href="/privacy-policy" style={{ color: RUST }}>Privacy Policy</Link>.</Typography>} />
              {errs.consent && <Typography sx={{ color: "#d32f2f", fontSize: 12, ml: 4 }}>{errs.consent}</Typography>}
            </Grid>
            <Grid size={12}>
              <Button onClick={submit} disabled={submitting} fullWidth variant="contained" disableElevation
                sx={{ width: "100% !important", height: 52, borderRadius: "32px", background: RUST, color: "#fff", fontSize: 16, fontWeight: 700, fontFamily: "Inter", textTransform: "none", boxShadow: "0 4px 14px rgba(205,72,42,0.35)", "&:hover": { background: RUSTD }, "&.Mui-disabled": { background: RUST, opacity: 0.7, color: "#fff" } }}>
                {submitting ? <CircularProgress size={22} sx={{ color: "#fff" }} /> : "Submit application"}
              </Button>
            </Grid>
          </Grid>
        )}
      </DialogContent>
    </Dialog>
  );
}
