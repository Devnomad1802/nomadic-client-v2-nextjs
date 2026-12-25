"use client";

import React, { useEffect, useRef, useState } from "react";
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

export default function NomiWhatsApp() {
  const activeTrip = useActiveTrip();
  const [idleFrame, setIdleFrame] = useState("idle");
  const [waveFrame, setWaveFrame] = useState("wave1");
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [waving, setWaving] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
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

  return (
    <div className={`nomi-wa${activeTrip ? " nomi-wa--trip" : ""}`}>
      {bubbleOpen && (
        <div className="nomi-wa-bubble" role="status" aria-live="polite">
          <span>Hi! Planning a trip?</span>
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
        aria-label={activeTrip?.title ? `Chat on WhatsApp about ${activeTrip.title}` : "Chat with Nomi on WhatsApp"}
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
          alt="Nomi — chat on WhatsApp"
          width={88}
          height={88}
          loading="lazy"
          decoding="async"
          className={`nomi-wa-img${reducedMotion || bubbleOpen || waving ? " nomi-wa-img--static" : ""}`}
        />
      </a>
    </div>
  );
}
