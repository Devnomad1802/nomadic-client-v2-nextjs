"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useActiveTrip } from "../utils/activeTripStore";
import "./nomiWhatsApp.css";

const WHATSAPP_NUMBER = "918623929751";
const BUBBLE_SESSION_KEY = "nt_nomi_bubble_shown";

const FRAMES = {
  idle: "/nomi/nomi-1-idle.webp",
  bob: "/nomi/nomi-2-bob.webp",
  blink: "/nomi/nomi-3-blink.webp",
  wave1: "/nomi/nomi-4-wave1.webp",
  wave2: "/nomi/nomi-5-wave2.webp",
  wave3: "/nomi/nomi-6-wave3.webp",
  point: "/nomi/nomi-7-point.webp",
  jump: "/nomi/nomi-8-jump.webp",
};

const WAVE_SEQ = ["wave1", "wave2", "wave3", "wave2"];

const WhatsAppGlyph = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export default function NomiWhatsApp() {
  const pathname = usePathname();
  const activeTrip = useActiveTrip();
  const isHome = pathname === "/";
  const [idleFrame, setIdleFrame] = useState("idle");
  const [waveFrame, setWaveFrame] = useState("wave1");
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [waving, setWaving] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [nearTop, setNearTop] = useState(true);
  const holdTimerRef = useRef(null);
  const waveIdxRef = useRef(0);

  // Respect OS reduced-motion setting.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    mq.addEventListener?.("change", sync);
    const init = window.setTimeout(sync, 0);
    return () => {
      window.clearTimeout(init);
      mq.removeEventListener?.("change", sync);
    };
  }, []);

  // Track scroll position so on mobile homepage above-the-fold, Nomi stays
  // clear of the Upcoming Trips filter chips.
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onScroll = () => setNearTop(window.scrollY < 180);
    const init = window.setTimeout(onScroll, 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(init);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  // Show speech bubble once per browser session after ~4 seconds.
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    try {
      if (window.sessionStorage.getItem(BUBBLE_SESSION_KEY) === "1") return undefined;
    } catch {
      /* ignore storage errors */
    }
    const t = window.setTimeout(() => {
      setBubbleOpen(true);
      try {
        window.sessionStorage.setItem(BUBBLE_SESSION_KEY, "1");
      } catch {
        /* ignore storage errors */
      }
    }, 4000);
    return () => window.clearTimeout(t);
  }, []);

  // Hover / tap-hold wave animation (wave1 -> wave2 -> wave3).
  useEffect(() => {
    if (!waving || reducedMotion) return undefined;
    waveIdxRef.current = 0;
    const iv = window.setInterval(() => {
      waveIdxRef.current = (waveIdxRef.current + 1) % WAVE_SEQ.length;
      setWaveFrame(WAVE_SEQ[waveIdxRef.current]);
    }, 220);
    return () => window.clearInterval(iv);
  }, [waving, reducedMotion]);

  // Idle pose: gentle idle/bob frame swap + occasional blink every few seconds.
  useEffect(() => {
    if (reducedMotion || waving || jumping || bubbleOpen) return undefined;
    let blinkTimeout;
    const blinkInterval = window.setInterval(() => {
      setIdleFrame("blink");
      blinkTimeout = window.setTimeout(() => {
        setIdleFrame("bob");
        blinkTimeout = window.setTimeout(() => setIdleFrame("idle"), 260);
      }, 170);
    }, 4200);
    return () => {
      window.clearInterval(blinkInterval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, [reducedMotion, waving, jumping, bubbleOpen]);

  const activePose = reducedMotion
    ? "idle"
    : jumping
      ? "jump"
      : waving
        ? waveFrame
        : bubbleOpen
          ? "point"
          : idleFrame;

  const message = activeTrip?.title
    ? `Hi, I'm interested in the ${activeTrip.title} trip.`
    : "Hi, I have a question about Nomadic Townies trips.";
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const startWave = () => {
    if (reducedMotion) return;
    setWaveFrame("wave1");
    setWaving(true);
  };
  const stopWave = () => {
    setWaving(false);
    setIdleFrame("idle");
  };
  const startHold = () => {
    if (reducedMotion) return;
    holdTimerRef.current = window.setTimeout(startWave, 160);
  };
  const endHold = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    stopWave();
  };

  const wrapperClass = [
    "nomi-wa",
    activeTrip ? "nomi-wa--trip" : "",
    isHome && !activeTrip && nearTop ? "nomi-wa--home-top" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClass}>
      {bubbleOpen && (
        <div className="nomi-wa-bubble" role="status" aria-live="polite">
          <span>Chat with us on WhatsApp</span>
          <button
            type="button"
            className="nomi-wa-bubble-close"
            aria-label="Close message"
            onClick={() => setBubbleOpen(false)}
          >
            ×
          </button>
        </div>
      )}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Nomadic Townies on WhatsApp"
        className="nomi-wa-btn"
        onMouseEnter={startWave}
        onMouseLeave={stopWave}
        onTouchStart={startHold}
        onTouchEnd={endHold}
        onTouchCancel={endHold}
        onClick={() => {
          setBubbleOpen(false);
          if (!reducedMotion) {
            setJumping(true);
            window.setTimeout(() => setJumping(false), 450);
          }
        }}
      >
        <img
          src={FRAMES[activePose] || FRAMES.idle}
          alt=""
          width={88}
          height={88}
          loading="lazy"
          decoding="async"
          className={`nomi-wa-img${reducedMotion || bubbleOpen || waving ? " nomi-wa-img--static" : ""}`}
        />
        <span className="nomi-wa-badge" aria-hidden="true">
          <WhatsAppGlyph />
        </span>
      </a>
    </div>
  );
}
