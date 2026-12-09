"use client";

import { Box, Container, Grid, Typography, Button, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "../Component/Footer";
import { baseUrl } from "../utils/api";

// Claude Design tokens (warm editorial). Scoped to Careers — no global changes.
const RUST = "#CF4A2C", RUST2 = "#E9622F", RUSTD = "#B83F23", INK = "#221C17";
const CREAM = "#FFFDF9", CREAM2 = "#FBF6EE", NEUTRAL = "#F4EEE4", BODY = "#5A5247", LINE = "#EADFCF";
const HEAD = "var(--playfair), Georgia, serif";
const pill = { borderRadius: "999px", textTransform: "none", fontWeight: 700, fontFamily: "Inter" };

const PRINCIPLES = [
  { t: "Curiosity", d: "We go looking for the overlooked — places, people and ideas worth sharing." },
  { t: "Meaningful experiences", d: "We build travel that changes people, not just itineraries that fill a weekend." },
  { t: "Human connections", d: "Every experience is led by a real person. Relationships come first." },
  { t: "Ownership", d: "We take initiative, follow through, and treat the work as our own." },
  { t: "Creativity", d: "We make things beyond the conventional travel package." },
];

const Chip = ({ children, accent }) => (
  <Typography sx={{ fontSize: "13px", fontWeight: accent ? 600 : 500, color: accent ? RUST : "#726A5E", background: accent ? "#FEF2EC" : NEUTRAL, px: 1.5, py: 0.4, borderRadius: "999px", fontFamily: "Inter" }}>
    {children}
  </Typography>
);

const Careers = () => {
  const [jobs, setJobs] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = () => {
    setJobs(null); setFailed(false);
    fetch(`${baseUrl}/careers/jobs`).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => setJobs(Array.isArray(d?.data) ? d.data : []))
      .catch(() => { setFailed(true); setJobs([]); }); // backend failure ≠ empty list
  };
  useEffect(() => { window.scrollTo(0, 0); load(); }, []);
  const scrollToRoles = () => document.getElementById("open-roles")?.scrollIntoView({ behavior: "smooth" });

  return (
    <Box sx={{ background: CREAM }}>
      {/* Hero */}
      <Box sx={{ background: CREAM2, borderBottom: `1px solid ${LINE}`, py: { xs: 8, md: 13 }, px: { xs: 3, md: 6 }, textAlign: "center" }}>
        <Typography sx={{ fontFamily: "Inter", fontSize: "13px", letterSpacing: "2.5px", fontWeight: 700, color: RUST, mb: 2.5 }}>
          CAREERS AT NOMADIC TOWNIES
        </Typography>
        <Typography component="h1" sx={{ fontFamily: HEAD, fontSize: { xs: "34px", sm: "44px", md: "58px" }, fontWeight: 700, color: INK, mb: 2.5, maxWidth: 820, mx: "auto", lineHeight: 1.1 }}>
          Work with purpose. Build beyond the ordinary.
        </Typography>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "16px", md: "19px" }, color: BODY, maxWidth: 660, mx: "auto", lineHeight: "170%", mb: 4 }}>
          We're building a world where travel is about people, meaningful connections and extraordinary experiences. Join us in creating something that matters.
        </Typography>
        <Button onClick={scrollToRoles} variant="contained" sx={{ ...pill, background: RUST, color: "#fff", px: 3.5, py: 1.3, "&:hover": { background: RUSTD } }}>
          Explore open roles
        </Button>
      </Box>

      {/* Working with Nomadic Townies */}
      <Container sx={{ py: { xs: 7, md: 10 }, maxWidth: "860px !important", textAlign: "center" }}>
        <Typography sx={{ fontFamily: HEAD, fontSize: { xs: "26px", md: "34px" }, fontWeight: 700, color: INK, mb: 2 }}>
          Working with Nomadic Townies
        </Typography>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "16px", md: "18px" }, color: BODY, lineHeight: "180%" }}>
          Nomadic Townies is a curated marketplace for host-led travel experiences — where you don't just book a trip, you find someone worth travelling with. We're a small, intentional team that cares about doing things thoughtfully, and we work with creative, resourceful people who want to build something meaningful.
        </Typography>
      </Container>

      {/* Current opportunities */}
      <Box id="open-roles" sx={{ background: CREAM2, borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, py: { xs: 7, md: 10 } }}>
        <Container>
          <Typography sx={{ fontFamily: HEAD, fontSize: { xs: "26px", md: "36px" }, fontWeight: 700, color: INK, mb: { xs: 4, md: 6 }, textAlign: "center" }}>
            Current opportunities
          </Typography>

          {jobs === null ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress sx={{ color: RUST }} /></Box>
          ) : failed ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Typography sx={{ fontFamily: "Inter", color: BODY, mb: 2 }}>We couldn't load openings right now.</Typography>
              <Button onClick={load} variant="outlined" sx={{ ...pill, borderColor: RUST, color: RUST, "&:hover": { background: RUST, color: "#fff" } }}>Retry</Button>
            </Box>
          ) : jobs.length === 0 ? (
            <Box sx={{ textAlign: "center", background: CREAM, border: `1px solid ${LINE}`, borderRadius: "20px", py: { xs: 6, md: 8 }, px: 3, maxWidth: 640, mx: "auto" }}>
              <Typography sx={{ fontFamily: HEAD, fontSize: { xs: "22px", md: "28px" }, fontWeight: 700, color: INK, mb: 1.5 }}>No open roles right now</Typography>
              <Typography sx={{ fontFamily: "Inter", fontSize: "15.5px", color: BODY, lineHeight: "170%", mb: 3 }}>
                We're not actively hiring at the moment — but we're always glad to hear from thoughtful, curious people. Introduce yourself and we'll reach out when something fits.
              </Typography>
              <Button component="a" href="mailto:hello@nomadictownies.com?subject=Introduction%20%E2%80%94%20Nomadic%20Townies" variant="contained" sx={{ ...pill, background: RUST, color: "#fff", px: 3, "&:hover": { background: RUSTD } }}>Introduce yourself</Button>
            </Box>
          ) : (
            <Grid container spacing={3} justifyContent={jobs.length === 1 ? "center" : "flex-start"}>
              {jobs.map((job) => (
                <Grid item xs={12} md={jobs.length === 1 ? 7 : 4} key={job.slug}>
                  <Box sx={{ background: CREAM, border: `1px solid ${LINE}`, borderRadius: "20px", p: { xs: 3, md: 4 }, height: "100%", display: "flex", flexDirection: "column", gap: 2, transition: "box-shadow .2s, transform .2s", "&:hover": { boxShadow: "0 8px 28px rgba(184,63,35,0.10)", transform: "translateY(-2px)" } }}>
                    <Typography sx={{ fontFamily: HEAD, fontSize: { xs: "21px", md: "23px" }, fontWeight: 700, color: INK }}>{job.title}</Typography>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      {job.employmentType ? <Chip accent>{job.employmentType}</Chip> : null}
                      {job.location ? <Chip>{job.location}</Chip> : null}
                      {job.workMode ? <Chip>{job.workMode}</Chip> : null}
                    </Box>
                    <Typography sx={{ fontFamily: "Inter", fontSize: "15px", color: BODY, lineHeight: "165%", flex: 1 }}>{job.summary}</Typography>
                    <Button component={Link} href={`/careers/${job.slug}`} variant="contained" sx={{ ...pill, background: RUST, color: "#fff", alignSelf: "flex-start", px: 3, "&:hover": { background: RUSTD } }}>
                      View role
                    </Button>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      {/* What drives us */}
      <Container sx={{ py: { xs: 7, md: 10 } }}>
        <Typography sx={{ fontFamily: HEAD, fontSize: { xs: "26px", md: "36px" }, fontWeight: 700, color: INK, mb: { xs: 4, md: 6 }, textAlign: "center" }}>
          What drives us
        </Typography>
        <Grid container spacing={3}>
          {PRINCIPLES.map((p, i) => (
            <Grid item xs={12} sm={6} md={i < 2 ? 6 : 4} key={p.t}>
              <Box sx={{ background: CREAM2, border: `1px solid ${LINE}`, borderRadius: "20px", p: { xs: 3, md: 3.5 }, height: "100%" }}>
                <Typography sx={{ fontFamily: HEAD, fontSize: "20px", fontWeight: 700, color: RUST, mb: 1 }}>{p.t}</Typography>
                <Typography sx={{ fontFamily: "Inter", fontSize: "15px", color: BODY, lineHeight: "168%" }}>{p.d}</Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* General CTA */}
      <Box sx={{ background: INK, py: { xs: 7, md: 9 }, textAlign: "center", px: 3 }}>
        <Typography sx={{ fontFamily: HEAD, fontSize: { xs: "24px", md: "32px" }, fontWeight: 700, color: "#fff", mb: 2 }}>
          Don't see the right role?
        </Typography>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "15px", md: "17px" }, color: "rgba(255,255,255,0.75)", maxWidth: 560, mx: "auto", lineHeight: "165%", mb: 3.5 }}>
          We're always interested in meeting people who care about travel done well. Tell us what you'd love to do.
        </Typography>
        <Button component="a" href="mailto:hello@nomadictownies.com?subject=Introduction%20%E2%80%94%20Nomadic%20Townies" variant="contained" sx={{ ...pill, background: RUST, color: "#fff", px: 3.5, "&:hover": { background: RUSTD } }}>
          Get in touch
        </Button>
      </Box>

      <Footer />
    </Box>
  );
};

export default Careers;
