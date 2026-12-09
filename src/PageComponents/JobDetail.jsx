"use client";

import { useMemo, useState } from "react";
import {
  Box, Container, Typography, Button, Grid, Chip, Dialog, DialogTitle, DialogContent,
  TextField, MenuItem, FormControlLabel, Checkbox, CircularProgress, IconButton, Divider, Alert, Breadcrumbs,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Link from "next/link";
import Footer from "../Component/Footer";
import { baseUrl } from "../utils/api";

const RUST = "#CF4A2C", RUSTD = "#B83F23", INK = "#221C17", BODY = "#5A5247", LINE = "#EADFCF", CREAM = "#FFFDF9", CREAM2 = "#FBF6EE", NEUTRAL = "#F4EEE4";
const HEAD = "var(--playfair), Georgia, serif";
const pill = { borderRadius: "999px", textTransform: "none", fontWeight: 700, fontFamily: "Inter" };
const EXPERIENCE = ["Fresher — no prior experience", "Less than 1 year", "1–3 years", "3–5 years", "5+ years"];

const Section = ({ title, children }) => children ? (
  <Box sx={{ mb: 4 }}>
    <Typography sx={{ fontFamily: HEAD, fontSize: { xs: "20px", md: "24px" }, fontWeight: 700, color: INK, mb: 1.5 }}>{title}</Typography>
    {children}
  </Box>
) : null;

const Bullets = ({ items }) => items?.length ? (
  <Box component="ul" sx={{ pl: 2.5, m: 0, "& li": { fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "178%", mb: 0.75 } }}>
    {items.map((x, i) => <li key={i}>{x}</li>)}
  </Box>
) : null;

export default function JobDetail({ job }) {
  const [open, setOpen] = useState(false);
  const isOpen = useMemo(() => {
    if (job.status !== "published") return false;
    if (job.applicationDeadline && new Date() > new Date(job.applicationDeadline)) return false;
    return true;
  }, [job]);
  const emailApply = job.applicationMethod === "email" || job.applicationMethod === "both";
  const formApply = (job.applicationMethod === "form" || job.applicationMethod === "both") && isOpen;
  const mailto = `mailto:${job.applicationEmail || "hello@nomadictownies.com"}?subject=${encodeURIComponent(`Application — ${job.title}`)}`;
  const infoChips = [job.employmentType, job.location, job.workMode, job.experience, job.workSchedule].filter(Boolean);

  const ApplyButtons = () => (
    <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
      {formApply && <Button onClick={() => setOpen(true)} variant="contained" sx={{ ...pill, background: RUST, color: "#fff", px: 3.5, "&:hover": { background: RUSTD } }}>Apply Now</Button>}
      {emailApply && isOpen && <Button component="a" href={mailto} variant="outlined" sx={{ ...pill, borderColor: RUST, color: RUST, "&:hover": { background: RUST, color: "#fff" } }}>Apply via Email</Button>}
    </Box>
  );

  return (
    <Box sx={{ background: CREAM }}>
      {/* Header */}
      <Box sx={{ background: CREAM2, borderBottom: `1px solid ${LINE}`, py: { xs: 4, md: 6 }, px: { xs: 3, md: 6 } }}>
        <Container sx={{ maxWidth: "1040px !important" }}>
          <Breadcrumbs sx={{ mb: 2, "& *": { fontSize: "13px", fontFamily: "Inter" } }}>
            <Link href="/careers" style={{ color: BODY, textDecoration: "none" }}>Careers</Link>
            <Typography sx={{ fontSize: "13px", color: INK }}>{job.title}</Typography>
          </Breadcrumbs>
          <Typography component="h1" sx={{ fontFamily: HEAD, fontSize: { xs: "28px", md: "44px" }, fontWeight: 700, color: INK, mb: 2, lineHeight: 1.12 }}>
            {job.title}
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2.5 }}>
            {infoChips.map((c, i) => (
              <Chip key={i} label={c} sx={{ background: i === 0 ? "#FEF2EC" : NEUTRAL, color: i === 0 ? RUST : "#726A5E", fontWeight: i === 0 ? 600 : 500, borderRadius: "999px", fontFamily: "Inter" }} />
            ))}
          </Box>
          {!isOpen ? (
            <Alert severity="info" sx={{ borderRadius: "12px", maxWidth: 560 }}>
              This role is {job.status === "published" ? "no longer accepting applications (deadline passed)" : "closed"}. See <Link href="/careers" style={{ color: RUSTD, fontWeight: 600 }}>current opportunities</Link>.
            </Alert>
          ) : <ApplyButtons />}
          {isOpen && job.applicationDeadline && (
            <Typography sx={{ fontFamily: "Inter", fontSize: "13.5px", color: BODY, mt: 2 }}>
              Apply by {new Date(job.applicationDeadline).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
            </Typography>
          )}
        </Container>
      </Box>

      {/* Body + sticky summary */}
      <Container sx={{ py: { xs: 5, md: 8 }, maxWidth: "1040px !important" }}>
        <Grid container spacing={{ xs: 0, md: 6 }}>
          <Grid item xs={12} md={7.5}>
            <Section title="About the opportunity">
              {job.description && <Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "182%", whiteSpace: "pre-line" }}>{job.description}</Typography>}
            </Section>
            <Section title="What you'll do"><Bullets items={job.responsibilities} /></Section>
            <Section title="What we're looking for"><Bullets items={job.requirements} /></Section>
            <Section title="Preferred qualifications"><Bullets items={job.goodToHave} /></Section>
            <Section title="Why collaborate with Nomadic Townies"><Bullets items={job.benefits} /></Section>
            {job.salary && <Section title="Engagement & compensation"><Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "175%" }}>{job.salary}</Typography></Section>}
            <Section title="How to apply">
              <Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "175%" }}>
                {formApply ? "Submit your details, a CV or professional profile, and a brief introduction explaining why this opportunity interests you." : emailApply ? "Apply by email with your CV or professional profile and a brief introduction." : "Applications are currently closed for this role."}
              </Typography>
            </Section>
          </Grid>

          {/* Sticky apply summary (desktop) */}
          <Grid item xs={12} md={4.5}>
            <Box sx={{ position: { md: "sticky" }, top: { md: 24 }, background: CREAM2, border: `1px solid ${LINE}`, borderRadius: "20px", p: 3 }}>
              <Typography sx={{ fontFamily: HEAD, fontSize: "20px", fontWeight: 700, color: INK, mb: 1.5 }}>Interested?</Typography>
              <Typography sx={{ fontFamily: "Inter", fontSize: "14px", color: BODY, lineHeight: "165%", mb: 2 }}>
                {isOpen ? "Apply in a couple of minutes — a CV or a LinkedIn/portfolio link works." : "This role isn't accepting applications."}
              </Typography>
              {isOpen ? <ApplyButtons /> : <Button component={Link} href="/careers" variant="outlined" sx={{ ...pill, borderColor: RUST, color: RUST }}>View all roles</Button>}
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, borderColor: LINE }} />
        <Button component={Link} href="/careers" startIcon={<ArrowBackIcon />} sx={{ color: BODY, textTransform: "none", fontWeight: 600, fontFamily: "Inter", "&:hover": { background: "transparent", color: RUST } }}>Back to Careers</Button>
      </Container>

      {/* Mobile sticky CTA */}
      {formApply && (
        <Box sx={{ display: { xs: "block", md: "none" }, position: "sticky", bottom: 0, zIndex: 20, background: CREAM, borderTop: `1px solid ${LINE}`, p: 2, boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
          <Button onClick={() => setOpen(true)} fullWidth variant="contained" sx={{ ...pill, background: RUST, color: "#fff", py: 1.3, "&:hover": { background: RUSTD } }}>Apply Now</Button>
        </Box>
      )}

      {formApply && <ApplyDialog job={job} open={open} onClose={() => setOpen(false)} />}
      <Footer />
    </Box>
  );
}

function ApplyDialog({ job, open, onClose }) {
  const empty = { fullName: "", email: "", phone: "", location: "", experience: "", linkedin: "", portfolio: "", intro: "" };
  const [f, setF] = useState(empty);
  const [resume, setResume] = useState(null);
  const [consent, setConsent] = useState(false);
  const [answers, setAnswers] = useState({});
  const [errs, setErrs] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null); // { reference, submittedAt, acknowledgmentEmail }
  const [serverErr, setServerErr] = useState("");
  const [copied, setCopied] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!f.fullName.trim()) e.fullName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Valid email required";
    if (resume) {
      if (!/\.(pdf|docx)$/i.test(resume.name)) e.resume = "PDF or DOCX only";
      else if (resume.size > 5 * 1024 * 1024) e.resume = "Max 5 MB";
    }
    if (f.linkedin && !/^https?:\/\//i.test(f.linkedin)) e.linkedin = "Must start with http(s)://";
    if (f.portfolio && !/^https?:\/\//i.test(f.portfolio)) e.portfolio = "Must start with http(s)://";
    // At least one of CV / LinkedIn / portfolio
    if (!resume && !f.linkedin.trim() && !f.portfolio.trim()) e.profile = "Add a CV, a LinkedIn profile, or a portfolio/website";
    if (f.intro.length > 2000) e.intro = "Max 2000 characters";
    if (!consent) e.consent = "Consent is required";
    (job.screeningQuestions || []).forEach((q) => { if (q.required && !String(answers[q.question] || "").trim()) e[`q:${q.question}`] = "Required"; });
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerErr("");
    if (!validate()) return;
    setSubmitting(true);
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
      setDone(j); // input preserved in state
    } catch { setServerErr("Network error — your details are kept, please retry."); }
    finally { setSubmitting(false); }
  };

  const copyRef = async () => { try { await navigator.clipboard.writeText(done.reference); setCopied(true); } catch {} };

  const field = (name, label, opts = {}) => (
    <TextField fullWidth size="small" label={label} value={f[name]} onChange={set(name)} error={!!errs[name]} helperText={errs[name] || opts.helper || ""}
      multiline={opts.multiline} minRows={opts.multiline ? 3 : undefined} type={opts.type || "text"} select={opts.select}
      inputProps={opts.maxLength ? { maxLength: opts.maxLength } : undefined}
      sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}>
      {opts.select ? opts.options.map((o) => <MenuItem key={o} value={o} sx={{ fontSize: 14 }}>{o}</MenuItem>) : null}
    </TextField>
  );

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: "20px" } }}>
      <DialogTitle sx={{ fontFamily: HEAD, fontWeight: 700, color: INK, pr: 6 }}>
        {done ? "You're one step closer." : `Apply — ${job.title}`}
        <IconButton onClick={onClose} sx={{ position: "absolute", right: 10, top: 10 }} disabled={submitting}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {done ? (
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, mb: 2 }}>Thank you for applying for <b>{done.jobTitle || job.title}</b>. We've received your application.</Typography>
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, background: CREAM2, border: `1px solid ${LINE}`, borderRadius: "12px", px: 2, py: 1, mb: 1.5 }}>
              <Typography sx={{ fontFamily: "Inter", fontSize: "15px", color: INK, fontWeight: 700 }}>{done.reference}</Typography>
              <IconButton size="small" onClick={copyRef}><ContentCopyIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>
            {copied && <Typography sx={{ fontSize: "12px", color: RUST, mb: 1 }}>Copied</Typography>}
            <Typography sx={{ fontFamily: "Inter", fontSize: "13px", color: BODY }}>
              Submitted {done.submittedAt ? new Date(done.submittedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST" : ""}
            </Typography>
            <Typography sx={{ fontFamily: "Inter", fontSize: "13px", color: done.acknowledgmentEmail === "sent" ? "#2e7d32" : BODY, mt: 0.5 }}>
              {done.acknowledgmentEmail === "sent" ? "A confirmation email has been sent to you." : "We'll email your confirmation shortly."}
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", mt: 3 }}>
              <Button component={Link} href="/careers" variant="outlined" sx={{ ...pill, borderColor: RUST, color: RUST }}>Back to Careers</Button>
              <Button onClick={onClose} variant="contained" sx={{ ...pill, background: RUST, "&:hover": { background: RUSTD } }}>Close</Button>
            </Box>
          </Box>
        ) : (
          <Grid container spacing={2} sx={{ pt: 1 }}>
            {serverErr && <Grid item xs={12}><Alert severity="error">{serverErr}</Alert></Grid>}
            {errs.profile && <Grid item xs={12}><Alert severity="warning">{errs.profile}</Alert></Grid>}
            <Grid item xs={12} sm={6}>{field("fullName", "Full name *")}</Grid>
            <Grid item xs={12} sm={6}>{field("email", "Email *", { type: "email" })}</Grid>
            <Grid item xs={12} sm={6}>{field("phone", "Phone")}</Grid>
            <Grid item xs={12} sm={6}>{field("location", "Current location")}</Grid>
            <Grid item xs={12} sm={6}>{field("experience", "Relevant experience", { select: true, options: EXPERIENCE })}</Grid>
            <Grid item xs={12} sm={6}>{field("linkedin", "LinkedIn URL")}</Grid>
            <Grid item xs={12}>{field("portfolio", "Portfolio / website")}</Grid>
            <Grid item xs={12}>{field("intro", "Brief introduction — why this opportunity?", { multiline: true, maxLength: 2000, helper: `${f.intro.length}/2000` })}</Grid>
            {(job.screeningQuestions || []).map((q) => (
              <Grid item xs={12} key={q.question}>
                <TextField fullWidth size="small" label={`${q.question}${q.required ? " *" : ""}`} value={answers[q.question] || ""}
                  onChange={(e) => setAnswers((s) => ({ ...s, [q.question]: e.target.value }))} error={!!errs[`q:${q.question}`]} helperText={errs[`q:${q.question}`] || ""}
                  multiline minRows={2} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }} />
              </Grid>
            ))}
            <Grid item xs={12}>
              <Button component="label" variant="outlined" startIcon={<UploadFileIcon />} fullWidth
                sx={{ borderColor: errs.resume ? "#d32f2f" : LINE, color: INK, borderRadius: "12px", textTransform: "none", justifyContent: "flex-start", py: 1.2 }}>
                {resume ? resume.name : "Upload CV — PDF/DOCX ≤5 MB (optional if LinkedIn/portfolio given)"}
                <input hidden type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => { setResume(e.target.files?.[0] || null); setErrs((s) => ({ ...s, resume: "", profile: "" })); }} />
              </Button>
              {resume && <Button size="small" onClick={() => setResume(null)} sx={{ textTransform: "none", color: BODY, mt: 0.5 }}>Remove file</Button>}
              {errs.resume && <Typography sx={{ color: "#d32f2f", fontSize: "12px", mt: 0.5, ml: 1 }}>{errs.resume}</Typography>}
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel control={<Checkbox checked={consent} onChange={(e) => setConsent(e.target.checked)} sx={{ color: RUST, "&.Mui-checked": { color: RUST } }} />}
                label={<Typography sx={{ fontSize: "13.5px", color: BODY }}>I consent to Nomadic Townies processing my details for recruitment, per the <Link href="/privacy-policy" style={{ color: RUST }}>Privacy Policy</Link>.</Typography>} />
              {errs.consent && <Typography sx={{ color: "#d32f2f", fontSize: "12px", ml: 4 }}>{errs.consent}</Typography>}
            </Grid>
            <Grid item xs={12}>
              <Button onClick={submit} disabled={submitting} variant="contained" fullWidth sx={{ ...pill, background: RUST, color: "#fff", py: 1.3, "&:hover": { background: RUSTD } }}>
                {submitting ? <CircularProgress size={22} sx={{ color: "#fff" }} /> : "Submit application"}
              </Button>
            </Grid>
          </Grid>
        )}
      </DialogContent>
    </Dialog>
  );
}
