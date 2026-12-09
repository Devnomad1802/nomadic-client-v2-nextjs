"use client";

import { useState } from "react";
import {
  Box, Container, Typography, Button, Grid, Chip, Dialog, DialogTitle, DialogContent,
  TextField, FormControlLabel, Checkbox, CircularProgress, IconButton, Divider, Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import Link from "next/link";
import Footer from "../Component/Footer";
import { baseUrl } from "../utils/api";

const RUST = "#CF4A2C", INK = "#3C3228", BODY = "#5A5247", LINE = "#E6DDCF", CHIP2 = "#F1EADD";

const Section = ({ title, children }) =>
  children ? (
    <Box sx={{ mb: 4 }}>
      <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "18px", md: "20px" }, fontWeight: 700, color: INK, mb: 1.5 }}>{title}</Typography>
      {children}
    </Box>
  ) : null;

const Bullets = ({ items }) =>
  items?.length ? (
    <Box component="ul" sx={{ pl: 2.5, m: 0, "& li": { fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "175%", mb: 0.75 } }}>
      {items.map((x, i) => <li key={i}>{x}</li>)}
    </Box>
  ) : null;

export default function JobDetail({ job }) {
  const [open, setOpen] = useState(false);
  const emailApply = job.applicationMethod === "email" || job.applicationMethod === "both";
  const formApply = job.applicationMethod === "form" || job.applicationMethod === "both";
  const mailto = `mailto:${job.applicationEmail || "hello@nomadictownies.com"}?subject=${encodeURIComponent(`Application — ${job.title}`)}`;

  const infoChips = [job.employmentType, job.location, job.workMode, job.experience, job.workSchedule].filter(Boolean);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ background: "#FBF7F0", borderBottom: `1px solid ${LINE}`, py: { xs: 5, md: 7 }, px: { xs: 3, md: 6 } }}>
        <Container sx={{ maxWidth: "880px !important" }}>
          <Button component={Link} href="/careers" startIcon={<ArrowBackIcon />} sx={{ color: BODY, textTransform: "none", mb: 2, "&:hover": { background: "transparent", color: RUST } }}>
            Back to Careers
          </Button>
          <Typography component="h1" sx={{ fontFamily: "Inter", fontSize: { xs: "26px", md: "40px" }, fontWeight: 700, color: INK, mb: 2, lineHeight: 1.15 }}>
            {job.title}
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3 }}>
            {infoChips.map((c, i) => (
              <Chip key={i} label={c} sx={{ background: i === 0 ? "#FEF2EC" : CHIP2, color: i === 0 ? RUST : "#726A5E", fontWeight: i === 0 ? 600 : 500, borderRadius: "20px" }} />
            ))}
          </Box>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            {formApply && (
              <Button onClick={() => setOpen(true)} variant="contained" sx={{ background: RUST, color: "#fff", borderRadius: "10px", textTransform: "none", fontWeight: 700, px: 3, "&:hover": { background: "#b53f23" } }}>
                Apply Now
              </Button>
            )}
            {emailApply && (
              <Button component="a" href={mailto} variant="outlined" sx={{ borderColor: RUST, color: RUST, borderRadius: "10px", textTransform: "none", fontWeight: 600, "&:hover": { background: RUST, color: "#fff" } }}>
                Apply via Email
              </Button>
            )}
          </Box>
          {job.applicationDeadline && (
            <Typography sx={{ fontFamily: "Inter", fontSize: "13.5px", color: BODY, mt: 2 }}>
              Apply by {new Date(job.applicationDeadline).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
            </Typography>
          )}
        </Container>
      </Box>

      {/* Body */}
      <Container sx={{ py: { xs: 5, md: 8 }, maxWidth: "880px !important" }}>
        <Section title="About the role">
          {job.description && <Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "180%", whiteSpace: "pre-line" }}>{job.description}</Typography>}
        </Section>
        <Section title="What you'll do"><Bullets items={job.responsibilities} /></Section>
        <Section title="What we're looking for"><Bullets items={job.requirements} /></Section>
        <Section title="Good to have"><Bullets items={job.goodToHave} /></Section>
        <Section title="Why collaborate with Nomadic Townies"><Bullets items={job.benefits} /></Section>
        {job.salary && (
          <Section title="Compensation">
            <Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "175%" }}>{job.salary}</Typography>
          </Section>
        )}
        <Section title="How to apply">
          <Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "175%" }}>
            {formApply ? "Submit your details, CV and a brief introduction via the application form." : "Apply by email with your CV and a brief introduction."}
          </Typography>
        </Section>

        <Divider sx={{ my: 4, borderColor: LINE }} />
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          {formApply && <Button onClick={() => setOpen(true)} variant="contained" sx={{ background: RUST, color: "#fff", borderRadius: "10px", textTransform: "none", fontWeight: 700, px: 3, "&:hover": { background: "#b53f23" } }}>Apply Now</Button>}
          <Button component={Link} href="/careers" variant="text" sx={{ color: BODY, textTransform: "none", fontWeight: 600 }}>View all roles</Button>
        </Box>
      </Container>

      {formApply && <ApplyDialog job={job} open={open} onClose={() => setOpen(false)} />}
      <Footer />
    </Box>
  );
}

function ApplyDialog({ job, open, onClose }) {
  const empty = { fullName: "", email: "", phone: "", location: "", experience: "", linkedin: "", portfolio: "", coverLetter: "" };
  const [f, setF] = useState(empty);
  const [resume, setResume] = useState(null);
  const [consent, setConsent] = useState(false);
  const [answers, setAnswers] = useState({});
  const [errs, setErrs] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null); // reference on success
  const [serverErr, setServerErr] = useState("");

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!f.fullName.trim()) e.fullName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Valid email required";
    if (!resume) e.resume = "Attach your CV (PDF or DOCX)";
    else if (!/\.(pdf|docx)$/i.test(resume.name)) e.resume = "PDF or DOCX only";
    else if (resume.size > 5 * 1024 * 1024) e.resume = "Max 5 MB";
    if (f.linkedin && !/^https?:\/\//i.test(f.linkedin)) e.linkedin = "Must start with http(s)://";
    if (f.portfolio && !/^https?:\/\//i.test(f.portfolio)) e.portfolio = "Must start with http(s)://";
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
      fd.append("resume", resume);
      const sa = (job.screeningQuestions || []).map((q) => ({ question: q.question, answer: answers[q.question] || "" }));
      if (sa.length) fd.append("screeningAnswers", JSON.stringify(sa));
      const res = await fetch(`${baseUrl}/careers/jobs/${job.slug}/apply`, { method: "POST", body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { setServerErr(j?.message || "Could not submit. Please try again."); setErrs(j?.errors || {}); return; }
      setDone(j.reference); // input preserved in state if user reopens
    } catch (_) { setServerErr("Network error — your details are kept, please retry."); }
    finally { setSubmitting(false); }
  };

  const field = (name, label, opts = {}) => (
    <TextField fullWidth size="small" label={label} value={f[name]} onChange={set(name)} error={!!errs[name]} helperText={errs[name] || opts.helper || ""}
      multiline={opts.multiline} minRows={opts.multiline ? 3 : undefined} type={opts.type || "text"}
      sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }} />
  );

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: "16px" } }}>
      <DialogTitle sx={{ fontFamily: "Inter", fontWeight: 700, color: INK, pr: 6 }}>
        {done ? "Application received" : `Apply — ${job.title}`}
        <IconButton onClick={onClose} sx={{ position: "absolute", right: 10, top: 10 }} disabled={submitting}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {done ? (
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Typography sx={{ fontFamily: "Inter", fontSize: "16px", color: BODY, mb: 1 }}>Thank you — we've received your application.</Typography>
            <Typography sx={{ fontFamily: "Inter", fontSize: "15px", color: INK, fontWeight: 700 }}>Reference: {done}</Typography>
            <Typography sx={{ fontFamily: "Inter", fontSize: "13.5px", color: BODY, mt: 1 }}>A confirmation has been emailed to you.</Typography>
            <Button onClick={onClose} variant="contained" sx={{ mt: 3, background: RUST, borderRadius: "10px", textTransform: "none", "&:hover": { background: "#b53f23" } }}>Close</Button>
          </Box>
        ) : (
          <Grid container spacing={2} sx={{ pt: 1 }}>
            {serverErr && <Grid item xs={12}><Alert severity="error">{serverErr}</Alert></Grid>}
            <Grid item xs={12} sm={6}>{field("fullName", "Full name *")}</Grid>
            <Grid item xs={12} sm={6}>{field("email", "Email *", { type: "email" })}</Grid>
            <Grid item xs={12} sm={6}>{field("phone", "Phone")}</Grid>
            <Grid item xs={12} sm={6}>{field("location", "Current location")}</Grid>
            <Grid item xs={12} sm={6}>{field("linkedin", "LinkedIn URL")}</Grid>
            <Grid item xs={12} sm={6}>{field("portfolio", "Portfolio / website")}</Grid>
            <Grid item xs={12}>{field("experience", "Relevant experience", { multiline: true })}</Grid>
            <Grid item xs={12}>{field("coverLetter", "Why this opportunity interests you", { multiline: true })}</Grid>
            {(job.screeningQuestions || []).map((q) => (
              <Grid item xs={12} key={q.question}>
                <TextField fullWidth size="small" label={`${q.question}${q.required ? " *" : ""}`} value={answers[q.question] || ""}
                  onChange={(e) => setAnswers((s) => ({ ...s, [q.question]: e.target.value }))} error={!!errs[`q:${q.question}`]} helperText={errs[`q:${q.question}`] || ""}
                  multiline minRows={2} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }} />
              </Grid>
            ))}
            <Grid item xs={12}>
              <Button component="label" variant="outlined" startIcon={<UploadFileIcon />} fullWidth
                sx={{ borderColor: errs.resume ? "#d32f2f" : LINE, color: INK, borderRadius: "10px", textTransform: "none", justifyContent: "flex-start", py: 1.2 }}>
                {resume ? resume.name : "Upload CV (PDF or DOCX, max 5 MB) *"}
                <input hidden type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => { setResume(e.target.files?.[0] || null); setErrs((s) => ({ ...s, resume: "" })); }} />
              </Button>
              {errs.resume && <Typography sx={{ color: "#d32f2f", fontSize: "12px", mt: 0.5, ml: 1 }}>{errs.resume}</Typography>}
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel control={<Checkbox checked={consent} onChange={(e) => setConsent(e.target.checked)} sx={{ color: RUST, "&.Mui-checked": { color: RUST } }} />}
                label={<Typography sx={{ fontSize: "13.5px", color: BODY }}>I consent to Nomadic Townies processing my details for recruitment, per the Privacy Policy.</Typography>} />
              {errs.consent && <Typography sx={{ color: "#d32f2f", fontSize: "12px", ml: 4 }}>{errs.consent}</Typography>}
            </Grid>
            <Grid item xs={12}>
              <Button onClick={submit} disabled={submitting} variant="contained" fullWidth
                sx={{ background: RUST, color: "#fff", borderRadius: "10px", textTransform: "none", fontWeight: 700, py: 1.2, "&:hover": { background: "#b53f23" } }}>
                {submitting ? <CircularProgress size={22} sx={{ color: "#fff" }} /> : "Submit application"}
              </Button>
            </Grid>
          </Grid>
        )}
      </DialogContent>
    </Dialog>
  );
}
