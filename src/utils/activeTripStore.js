"use client";

// Tiny reactive store so global chrome (Nomi WhatsApp button and Navbar's
// EnquirNow modal) knows which trip the traveller is currently viewing,
// without prop-drilling or coupling routes together. Mirrors authModalStore.
import { useSyncExternalStore } from "react";

let activeTrip = null; // { title: string, slug?: string } | null
const subs = new Set();
const emit = () => subs.forEach((fn) => fn());

export const setActiveTrip = (trip) => {
  const next = trip && trip.title ? { title: String(trip.title).trim(), slug: trip.slug || "" } : null;
  if (
    (activeTrip?.title || "") === (next?.title || "") &&
    (activeTrip?.slug || "") === (next?.slug || "")
  ) {
    return;
  }
  activeTrip = next;
  emit();
};

export const clearActiveTrip = () => setActiveTrip(null);

const subscribe = (cb) => {
  subs.add(cb);
  return () => subs.delete(cb);
};
const getSnapshot = () => activeTrip;
const getServerSnapshot = () => null;

export const useActiveTrip = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
