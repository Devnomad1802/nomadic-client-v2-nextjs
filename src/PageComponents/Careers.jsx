"use client";

import { Box, Container, Grid, Typography, Button, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import Link from "next/link";
import Footer from "../Component/Footer";
import { baseUrl } from "../utils/api";

// Design tokens from the existing page — preserved.
const RUST = "#CF4A2C", INK = "#3C3228", BODY = "#5A5247", LINE = "#E6DDCF", CHIP1 = "#FEF2EC", CHIP2 = "#F1EADD";

const Chip = ({ children, accent }) => (
  <Typography sx={{ fontSize: "13px", fontWeight: accent ? 600 : 500, color: accent ? RUST : "#726A5E", background: accent ? CHIP1 : CHIP2, px: 1.5, py: 0.3, borderRadius: "20px" }}>
    {children}
  </Typography>
);

const Careers = () => {
  const [jobs, setJobs] = useState(null); // null = loading
  const [err, setErr] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    let alive = true;
    fetch(`${baseUrl}/careers/jobs`)
      .then((r) => r.json())
      .then((d) => { if (alive) setJobs(Array.isArray(d?.data) ? d.data : []); })
      .catch(() => { if (alive) { setErr("Could not load openings."); setJobs([]); } });
    return () => { alive = false; };
  }, []);

  const scrollToRoles = () => document.getElementById("open-roles")?.scrollIntoView({ behavior: "smooth" });

  return (
    <Box>
      {/* Hero */}
      <Box sx={{ background: RUST, py: { xs: 8, md: 12 }, px: { xs: 3, md: 6 }, textAlign: "center" }}>
        <Typography sx={{ fontFamily: "Inter", fontSize: "13px", letterSpacing: "2px", fontWeight: 700, color: "rgba(255,255,255,0.8)", mb: 2 }}>
          CAREERS AT NOMADIC TOWNIES
        </Typography>
        <Typography component="h1" sx={{ fontFamily: "Inter", fontSize: { xs: "28px", sm: "36px", md: "48px" }, fontWeight: 700, color: "#fff", mb: 2, maxWidth: 760, mx: "auto", lineHeight: 1.15 }}>
          Build something meaningful. Go beyond the ordinary.
        </Typography>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "16px", md: "20px" }, color: "rgba(255,255,255,0.85)", maxWidth: 640, mx: "auto", lineHeight: "160%", mb: 4 }}>
          We're building a world where travel is about people, connection and extraordinary experiences. Come be a part of it.
        </Typography>
        <Button onClick={scrollToRoles} variant="contained" sx={{ background: "#fff", color: RUST, borderRadius: "10px", textTransform: "none", fontWeight: 700, px: 3, py: 1.2, "&:hover": { background: "rgba(255,255,255,0.9)" } }}>
          Explore open roles
        </Button>
      </Box>

      {/* Intro */}
      <Container sx={{ pt: { xs: 6, md: 9 }, pb: { xs: 2, md: 3 }, textAlign: "center", maxWidth: "760px !important" }}>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "16px", md: "18px" }, color: BODY, lineHeight: "175%" }}>
          Nomadic Townies is a curated marketplace for host-led travel experiences — where you don't just book a trip, you find someone worth travelling with. We work with creative, resourceful people who care about doing things thoughtfully.
        </Typography>
      </Container>

      {/* Open Roles */}
      <Container id="open-roles" sx={{ py: { xs: 6, md: 10 } }}>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "22px", md: "32px" }, fontWeight: 700, color: INK, mb: 5, textAlign: "center" }}>
          Current openings
        </Typography>

        {jobs === null ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress sx={{ color: RUST }} /></Box>
        ) : jobs.length === 0 ? (
          <Box sx={{ textAlign: "center", border: `1px dashed ${LINE}`, borderRadius: "16px", py: { xs: 6, md: 8 }, px: 3, maxWidth: 620, mx: "auto" }}>
            <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "20px", md: "24px" }, fontWeight: 700, color: INK, mb: 1 }}>
              No open roles right now
            </Typography>
            <Typography sx={{ fontFamily: "Inter", fontSize: "15px", color: BODY, lineHeight: "165%", mb: 3 }}>
              {err || "We're not actively hiring at the moment — but we're always glad to hear from thoughtful, curious people. Introduce yourself and we'll reach out when something fits."}
            </Typography>
            <Button component="a" href="mailto:hello@nomadictownies.com?subject=Introduction%20%E2%80%94%20Nomadic%20Townies" variant="outlined" sx={{ borderColor: RUST, color: RUST, borderRadius: "10px", textTransform: "none", fontWeight: 600, "&:hover": { background: RUST, color: "#fff" } }}>
              Introduce yourself
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3} justifyContent={jobs.length === 1 ? "center" : "flex-start"}>
            {jobs.map((job) => (
              <Grid item xs={12} md={jobs.length === 1 ? 7 : 4} key={job.slug}>
                <Box sx={{ border: `1px solid ${LINE}`, borderRadius: "16px", p: { xs: 3, md: 4 }, height: "100%", display: "flex", flexDirection: "column", gap: 2, transition: "box-shadow .2s", "&:hover": { boxShadow: "0 4px 20px rgba(0,0,0,0.08)" } }}>
                  <Box>
                    <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "18px", md: "20px" }, fontWeight: 700, color: INK, mb: 1 }}>{job.title}</Typography>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      {job.employmentType ? <Chip accent>{job.employmentType}</Chip> : null}
                      {job.location ? <Chip>{job.location}</Chip> : null}
                      {job.workMode ? <Chip>{job.workMode}</Chip> : null}
                    </Box>
                  </Box>
                  <Typography sx={{ fontFamily: "Inter", fontSize: "15px", color: BODY, lineHeight: "160%", flex: 1 }}>{job.summary}</Typography>
                  <Button component={Link} href={`/careers/${job.slug}`} variant="outlined" sx={{ borderColor: RUST, color: RUST, borderRadius: "10px", textTransform: "none", fontWeight: 600, alignSelf: "flex-start", px: 2.5, "&:hover": { background: RUST, color: "#fff" } }}>
                    View role
                  </Button>
                </Box>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* General CTA */}
      <Box sx={{ background: "#221C17", py: { xs: 6, md: 8 }, textAlign: "center", px: 3 }}>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "20px", md: "28px" }, fontWeight: 700, color: "#fff", mb: 2 }}>
          Don't see the right role?
        </Typography>
        <Typography sx={{ fontFamily: "Inter", fontSize: { xs: "15px", md: "17px" }, color: "rgba(255,255,255,0.75)", maxWidth: 560, mx: "auto", lineHeight: "165%", mb: 3 }}>
          We're always interested in meeting people who care about travel done well. Tell us what you'd love to do.
        </Typography>
        <Button component="a" href="mailto:hello@nomadictownies.com?subject=Introduction%20%E2%80%94%20Nomadic%20Townies" variant="contained" sx={{ background: RUST, color: "#fff", borderRadius: "10px", textTransform: "none", fontWeight: 700, px: 3, "&:hover": { background: "#b53f23" } }}>
          Get in touch
        </Button>
      </Box>

      <Footer />
    </Box>
  );
};

export default Careers;
