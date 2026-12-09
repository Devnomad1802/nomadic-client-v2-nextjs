"use client";

import { Box, Container, Typography, Button, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "../Component/Footer";
import { baseUrl } from "../utils/api";

// Tokens from the Claude Design "Landing" board (faithful).
const RUST = "#CF4A2C", RUSTD = "#B83F23", CORAL = "#F5C4B4", INK = "#221C17", HEADINK = "#3C3228", BODY = "#5A5247", SUB = "#726A5E";
const PAGE = "#FFFDF9", ROLES_BG = "#FBF6EE", CTA_BG = "#FDF3EE", CTA_BORDER = "#F6E4DC";
const L1 = "#F1EADD", L2 = "#E6DDCF", L3 = "#D8CFC0";
const HEAD = "var(--playfair), Georgia, serif";
const CONTACT = "careers@nomadictownies.com";

const Ico = ({ d, s = 18, sw = 1.8, stroke = "currentColor", children }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children || <path d={d} />}</svg>
);
const PinIcon = (p) => <Ico {...p}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Ico>;
const BagIcon = (p) => <Ico {...p}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></Ico>;
const GlobeIcon = (p) => <Ico {...p}><circle cx="12" cy="12" r="9" /><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></Ico>;
const CheckIcon = (p) => <Ico {...p}><path d="M20 6 9 17l-5-5" /></Ico>;
const MailIcon = (p) => <Ico {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Ico>;
const DownIcon = (p) => <Ico {...p} sw={2}><path d="M12 5v14M6 13l6 6 6-6" /></Ico>;
const ArrowIcon = (p) => <Ico {...p} sw={2}><path d="M5 12h14M13 6l6 6-6 6" /></Ico>;

const PRINCIPLES = [
  ["01", "Curiosity", "Ask why, go see for yourself, and stay open to being surprised."],
  ["02", "Meaningful experiences", "Depth over checklists — moments that stay with people long after."],
  ["03", "Human connections", "Hosts, travellers and communities first; the itinerary follows."],
  ["04", "Ownership", "See it through, from the first idea to the last traveller home."],
  ["05", "Creativity", "Find the unexpected angle on a place, a story or a problem."],
];

const pill = (extra) => ({ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px", height: 52, px: 3.5, borderRadius: "32px", fontSize: 16, fontWeight: 600, textDecoration: "none", textTransform: "none", fontFamily: "Inter", boxSizing: "border-box", ...extra });

const Careers = () => {
  const [jobs, setJobs] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = () => {
    setJobs(null); setFailed(false);
    fetch(`${baseUrl}/careers/jobs`).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => setJobs(Array.isArray(d?.data) ? d.data : []))
      .catch(() => { setFailed(true); setJobs([]); });
  };
  useEffect(() => { window.scrollTo(0, 0); load(); }, []);
  const empty = jobs !== null && !failed && jobs.length === 0;
  const hasJobs = jobs !== null && jobs.length > 0;
  const locSummary = hasJobs ? [...new Set(jobs.map((j) => j.location).filter(Boolean))].join(" · ") : "";

  return (
    <Box sx={{ background: PAGE, fontFamily: "Inter, system-ui, sans-serif", color: BODY, "& h1, & h2, & h3, & p, & li": { textAlign: "left" } }}>
      {/* Hero — dark */}
      <Box component="section" sx={{ background: INK, color: "#fff" }}>
        <Container maxWidth={false} sx={{ maxWidth: "1296px !important", px: { xs: "20px", md: "48px" }, py: { xs: "48px", md: "80px" }, display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "40px" }}>
          <Box sx={{ flex: "1 1 560px", minWidth: 0, maxWidth: 780, display: "flex", flexDirection: "column", gap: "20px" }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: CORAL }}>Careers at Nomadic Townies</Typography>
            {empty ? (
              <>
                <Typography component="h1" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 38, md: 60 }, lineHeight: 1.08, fontWeight: 700, letterSpacing: "-0.015em", color: "#fff" }}>Good things <Box component="em" sx={{ color: CORAL }}>take time.</Box></Typography>
                <Typography sx={{ m: 0, fontSize: { xs: 17, md: 20 }, lineHeight: 1.6, color: "rgba(255,255,255,0.85)", maxWidth: 620 }}>We don't have any open positions right now, but we're always interested in connecting with people who believe in meaningful travel and extraordinary experiences.</Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: "12px", mt: "8px" }}>
                  <Box component="a" href={`mailto:${CONTACT}`} sx={pill({ background: RUST, color: "#fff", boxShadow: "0 4px 14px rgba(205,72,42,0.35)" })}><MailIcon sw={1.9} />Introduce yourself</Box>
                  <Box component="a" href="https://www.nomadictownies.com/" sx={pill({ background: "rgba(0,0,0,0.6)", border: "1px solid #5A5247", color: "#fff" })}>Explore Nomadic Townies</Box>
                </Box>
              </>
            ) : (
              <>
                <Typography component="h1" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 38, md: 60 }, lineHeight: 1.08, fontWeight: 700, letterSpacing: "-0.015em", color: "#fff" }}>Work with purpose.<br />Build beyond the <Box component="em" sx={{ color: CORAL }}>ordinary.</Box></Typography>
                <Typography sx={{ m: 0, fontSize: { xs: 17, md: 20 }, lineHeight: 1.6, color: "rgba(255,255,255,0.85)", maxWidth: 620 }}>We're building a world where travel is about people, meaningful connections and extraordinary experiences. Join us in creating something that matters.</Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: "12px", mt: "8px" }}>
                  <Box component="a" href="#roles" sx={pill({ background: RUST, color: "#fff", boxShadow: "0 4px 14px rgba(205,72,42,0.35)" })}>Explore Open Roles<DownIcon /></Box>
                </Box>
              </>
            )}
          </Box>
          {hasJobs && (
            <Box sx={{ flex: "0 1 320px", border: "1px solid #3C3228", borderRadius: "20px", p: "24px", display: "flex", flexDirection: "column", gap: "16px", fontSize: 14, color: "#D8CFC0" }}>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                <Typography sx={{ fontFamily: HEAD, fontSize: 40, fontWeight: 700, color: "#fff", lineHeight: 1 }}>{jobs.length}</Typography>
                <span>{jobs.length === 1 ? "open role" : "open roles"} right now</span>
              </Box>
              <Box sx={{ height: "1px", background: "#3C3228" }} />
              <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}><PinIcon stroke={CORAL} />{locSummary || "Across India"}</Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}><CheckIcon stroke={CORAL} />Apply online — no account needed</Box>
            </Box>
          )}
        </Container>
      </Box>

      {/* Working with Nomadic Townies */}
      <Container maxWidth={false} sx={{ maxWidth: "1296px !important", px: { xs: "20px", md: "48px" }, py: { xs: "56px", md: "96px" }, display: "flex", flexWrap: "wrap", gap: "32px 72px" }}>
        <Box sx={{ flex: "1 1 380px", minWidth: 0, display: "flex", flexDirection: "column", gap: "14px" }}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: RUSTD }}>Working with Nomadic Townies</Typography>
          <Typography component="h2" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 28, md: 40 }, lineHeight: 1.12, fontWeight: 700, letterSpacing: "-0.015em", color: HEADINK }}>Travel that's built around <Box component="em" sx={{ color: RUST }}>people</Box>, not places.</Typography>
        </Box>
        <Box sx={{ flex: "1 1 480px", minWidth: 0, display: "flex", flexDirection: "column", gap: "16px", fontSize: { xs: 16, md: 17 }, lineHeight: 1.7 }}>
          <Typography sx={{ m: 0 }}>Nomadic Townies is a curated marketplace for host-led travel — cultural immersions, community journeys, adventures and workshops, each led by someone who knows their place deeply.</Typography>
          <Typography sx={{ m: 0 }}>The work here sits where travellers, hosts and stories meet: shaping trips people remember, helping hosts share what they love, and telling those stories honestly.</Typography>
        </Box>
      </Container>

      {/* Current opportunities */}
      <Box component="section" id="roles" sx={{ background: ROLES_BG, borderTop: `1px solid ${L1}`, borderBottom: `1px solid ${L1}` }}>
        <Container maxWidth={false} sx={{ maxWidth: "1296px !important", px: { xs: "20px", md: "48px" }, py: { xs: "56px", md: "96px" }, display: "flex", flexDirection: "column", gap: "28px" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: RUSTD }}>Current opportunities</Typography>
            <Typography component="h2" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 28, md: 40 }, lineHeight: 1.12, fontWeight: 700, letterSpacing: "-0.015em", color: HEADINK }}>Find your next chapter</Typography>
          </Box>

          {jobs === null ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress sx={{ color: RUST }} /></Box>
          ) : failed ? (
            <Box sx={{ textAlign: "center", py: 3 }}>
              <Typography sx={{ color: BODY, mb: 2 }}>We couldn't load openings right now.</Typography>
              <Button onClick={load} sx={pill({ border: `1.5px solid ${RUST}`, background: ROLES_BG, color: RUSTD, height: 48, px: 3 })}>Retry</Button>
            </Box>
          ) : empty ? (
            <Box sx={{ background: "#fff", border: `1.5px dashed ${L3}`, borderRadius: "20px", p: { xs: "36px 22px", md: "56px 40px" }, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "14px", "& h3, & p": { textAlign: "center" } }}>
              <Box sx={{ width: 64, height: 64, borderRadius: "999px", background: "#FDF3EE", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico s={28} stroke={RUST} sw={1.7}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></Ico></Box>
              <Typography component="h3" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 21, md: 24 }, color: HEADINK }}>No open positions right now</Typography>
              <Typography sx={{ m: 0, maxWidth: 520, fontSize: 15, lineHeight: 1.65 }}>New roles are posted here first. Until then, send us a note about yourself and the kind of work you'd love to do.</Typography>
              <Box component="a" href={`mailto:${CONTACT}`} sx={pill({ border: `1.5px solid ${RUST}`, background: ROLES_BG, color: RUSTD, height: 48, px: 3, fontSize: 15 })}>{CONTACT}</Box>
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {jobs.map((job) => (
                <Box component="article" key={job.slug} sx={{ background: "#fff", borderRadius: "20px", boxShadow: "0 1px 3px #00000014, 0 4px 12px #0000000d", p: { xs: "22px", md: "32px 36px" }, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px 40px" }}>
                  <Box sx={{ flex: "1 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      <Box sx={{ display: "inline-flex", alignItems: "center", height: 26, px: "10px", borderRadius: "999px", background: "#E4F4EA", color: "#2E7D4F", fontSize: 12, fontWeight: 600 }}>● Accepting applications</Box>
                      {job.employmentType ? <Box sx={{ display: "inline-flex", alignItems: "center", height: 26, px: "10px", borderRadius: "999px", background: "#F4EEE4", color: BODY, fontSize: 12, fontWeight: 600 }}>{job.employmentType}</Box> : null}
                    </Box>
                    <Typography component="h3" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 21, md: 24 }, lineHeight: 1.25, fontWeight: 700, color: HEADINK }}>{job.title}</Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 14, fontWeight: 500, color: SUB }}>
                      {job.location ? <Box sx={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><PinIcon s={16} />{job.location}</Box> : null}
                      {job.employmentType ? <Box sx={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><BagIcon s={16} />{job.employmentType}</Box> : null}
                      {job.workMode === "Remote" ? <Box sx={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><GlobeIcon s={16} />Remote</Box> : null}
                    </Box>
                    <Typography sx={{ m: 0, fontSize: 15, lineHeight: 1.65, maxWidth: 680, color: BODY }}>{job.summary}</Typography>
                  </Box>
                  <Box component={Link} href={`/careers/${job.slug}`} aria-label={`View role: ${job.title}`} sx={{ flex: "0 0 auto", width: { xs: "100%", md: "auto" }, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", height: 48, px: 3, borderRadius: "32px", border: `1.5px solid ${RUST}`, background: ROLES_BG, color: RUSTD, fontSize: 15, fontWeight: 600, textDecoration: "none", boxSizing: "border-box" }}>View Role<ArrowIcon s={16} /></Box>
                </Box>
              ))}
            </Box>
          )}
        </Container>
      </Box>

      {/* What drives us */}
      <Container maxWidth={false} sx={{ maxWidth: "1296px !important", px: { xs: "20px", md: "48px" }, py: { xs: "56px", md: "96px" }, display: "flex", flexDirection: "column", gap: "36px" }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: 640 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: RUSTD }}>What drives us</Typography>
          <Typography component="h2" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 28, md: 40 }, lineHeight: 1.12, fontWeight: 700, letterSpacing: "-0.015em", color: HEADINK }}>The principles behind every journey</Typography>
        </Box>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 0, borderTop: `1px solid ${L2}` }}>
          {PRINCIPLES.map(([n, t, d]) => (
            <Box key={n} sx={{ p: "24px 24px 24px 0", borderBottom: `1px solid ${L2}`, display: "flex", flexDirection: "column", gap: "10px" }}>
              <Box component="span" sx={{ fontFamily: HEAD, fontStyle: "italic", fontSize: 20, color: RUST }}>{n}</Box>
              <Typography component="h3" sx={{ m: 0, fontFamily: HEAD, fontSize: 20, color: HEADINK }}>{t}</Typography>
              <Typography sx={{ m: 0, fontSize: 15, lineHeight: 1.6, color: BODY }}>{d}</Typography>
            </Box>
          ))}
        </Box>
      </Container>

      {/* CTA */}
      <Container maxWidth={false} sx={{ maxWidth: "1296px !important", px: { xs: "20px", md: "48px" }, pb: { xs: "56px", md: "96px" } }}>
        <Box sx={{ background: CTA_BG, border: `1px solid ${CTA_BORDER}`, borderRadius: "22px", p: { xs: "28px 22px", md: "48px 56px" }, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "24px 48px" }}>
          <Box sx={{ flex: "1 1 480px", minWidth: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
            <Typography component="h2" sx={{ m: 0, fontFamily: HEAD, fontSize: { xs: 24, md: 32 }, lineHeight: 1.15, fontWeight: 700, color: HEADINK }}>Don't see your next chapter here yet?</Typography>
            <Typography sx={{ m: 0, fontSize: 16, lineHeight: 1.65, color: BODY }}>We'd still love to hear from curious people who believe in what we're building.</Typography>
          </Box>
          <Box component="a" href={`mailto:${CONTACT}`} sx={pill({ background: RUST, color: "#fff", width: { xs: "100%", md: "auto" } })}><MailIcon sw={1.9} />Email {CONTACT}</Box>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
};

export default Careers;
