"use client";

// Tiny reactive store so any component (e.g. the chat drawer's "Sign in" CTA)
// can open the EXISTING sign-in modal (SignUpModal, owned by the Navbar) without
// prop-drilling or a second auth flow. Mirrors chatDrawerStore.
import { useSyncExternalStore } from "react";

let state = { open: false };
const subs = new Set();
const emit = () => subs.forEach((fn) => fn());

export const openAuth = () => { state = { open: true }; emit(); };
export const closeAuth = () => { state = { open: false }; emit(); };

const subscribe = (cb) => { subs.add(cb); return () => subs.delete(cb); };
const getSnapshot = () => state;

export const useAuthModal = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
