"use client";

import {
  Box,
  Container,
  IconButton,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { logo, logof } from "../Images";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import InstagramIcon from "@mui/icons-material/Instagram";
import FacebookRoundedIcon from "@mui/icons-material/FacebookRounded";
import FestiveFooterStrip from "./Festive/FestiveFooterStrip";

const footerLinks = [
  { name: "All Experiences", link: "/experiences" },
  { name: "About Us", link: "/about-us" },
  { name: "Careers", link: "/careers" },
  { name: "Blog", link: "/blog" },
  { name: "Travel Essentials", link: "/travel-essentials" },
  { name: "Contact Us", link: "/contact-us" },
  { name: "Terms & Conditions", link: "/terms-and-conditions" },
  { name: "Cancellation & Refund", link: "/cancellation-and-refund" },
  { name: "Privacy Policy", link: "/privacy-policy" },
];

const Footer = () => {
  return (
    <Box sx={{ background: "var(--footer-bg)", borderTop: "1px solid var(--footer-border)" }}>
      <FestiveFooterStrip />
      <Container maxWidth="md" sx={{ py: { xs: 5, md: 6 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 3,
          }}
        >
          {/* Logo */}
          <Box sx={{ width: { xs: "180px", md: "220px" } }}>
            <img
              className="nt-footer-logo-dark"
              src={logof}
              alt="Nomadic Townies"
              style={{ width: "100%", objectFit: "contain" }}
            />
            <img
              className="nt-footer-logo-light"
              src={logo}
              alt="Nomadic Townies"
              style={{ width: "100%", objectFit: "contain" }}
            />
          </Box>

          {/* Links — single row wrapping */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: { xs: "8px 16px", md: "8px 28px" },
            }}
          >
            {footerLinks.map((item, i) => (
              <Link
                key={i}
                to={item.link}
                onClick={() => window.scrollTo(0, 0)}
                style={{
                  color: "var(--footer-link)",
                  textDecoration: "none",
                  fontSize: "13px",
                  fontFamily: "Inter",
                }}
                onMouseEnter={(e) => (e.target.style.color = "var(--footer-link-hover)")}
                onMouseLeave={(e) => (e.target.style.color = "var(--footer-link)")}
              >
                {item.name}
              </Link>
            ))}
          </Box>

          {/* Divider */}
          <Box sx={{ height: "1px", background: "var(--footer-divider)", width: "100%" }} />

          {/* GST + Address */}
          <Box>
            <Typography
              sx={{
                color: "var(--footer-text)",
                fontSize: "13px",
                fontFamily: "Inter",
              }}
            >
              Nanded City, Pune, Maharashtra, India
            </Typography>
          </Box>

          {/* Contact Row */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: { xs: 2, md: 4 },
            }}
          >
            <Box
              component="a"
              href="mailto:hello@nomadictownies.com"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                color: "var(--footer-contact)",
                textDecoration: "none",
                fontSize: "13px",
                fontFamily: "Inter",
                "&:hover": { color: "var(--footer-contact-hover)" },
              }}
            >
              <EmailOutlinedIcon sx={{ fontSize: 16 }} />
              hello@nomadictownies.com
            </Box>
            <Box
              component="a"
              href="tel:+918623929751"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                color: "var(--footer-contact)",
                textDecoration: "none",
                fontSize: "13px",
                fontFamily: "Inter",
                "&:hover": { color: "var(--footer-contact-hover)" },
              }}
            >
              <PhoneOutlinedIcon sx={{ fontSize: 16 }} />
              8623929751
            </Box>
            <Box
              component="a"
              href="https://www.nomadictownies.com"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                color: "var(--footer-contact)",
                textDecoration: "none",
                fontSize: "13px",
                fontFamily: "Inter",
                "&:hover": { color: "var(--footer-contact-hover)" },
              }}
            >
              <LanguageOutlinedIcon sx={{ fontSize: 16 }} />
              www.nomadictownies.com
            </Box>
          </Box>

          {/* Social */}
          <Box sx={{ display: "flex", gap: 0.5 }}>
            <IconButton
              component="a"
              href="https://www.instagram.com/nomadic.townies/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              sx={{ color: "var(--footer-text)", "&:hover": { color: "#E1306C" } }}
              size="small"
            >
              <InstagramIcon fontSize="small" />
            </IconButton>
            <IconButton
              component="a"
              href="https://www.facebook.com/nomadictownies/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              sx={{ color: "var(--footer-text)", "&:hover": { color: "#1877F2" } }}
              size="small"
            >
              <FacebookRoundedIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Copyright */}
          <Typography
            sx={{
              color: "var(--footer-text)",
              fontSize: "12px",
              fontFamily: "Inter",
            }}
          >
            &copy; {new Date().getFullYear()} Nomadic Townies. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
