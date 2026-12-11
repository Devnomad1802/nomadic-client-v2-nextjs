"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  Typography,
  TextField,
  IconButton,
  ButtonBase,
  CircularProgress,
  Skeleton,
  useMediaQuery,
} from "@mui/material";
import { useRouter } from "next/navigation";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import {
  useGetMyHostChatsMutation,
  useSendHostChatMessageMutation,
  useMarkHostChatReadMutation,
} from "../../services";
import { setActiveChatConvo } from "../../utils/chatUiState";
import { setUnread } from "../../utils/chatDrawerStore";
import { openAuth } from "../../utils/authModalStore";

const INK = "#221C17";
const MUTED = "#726A5E";
const ORANGE = "#E9622F";       // brand accent — graphical marks (unread dot, send fill)
const BUBBLE = "#C14A1E";       // own-message bubble: brand orange-red, AA-safe w/ white (4.7:1)
const LINE = "#E6DDCF";

const fmtTime = (d) => {
  const t = new Date(d);
  if (isNaN(t)) return "";
  return t.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
};

// Shared centered state (guest / empty / expired / error): a minimal outlined
// conversation icon in a soft warm circle, title, body, one CTA, optional
// footnote. Brand colours/typography only — no new design system.
const StatePane = ({ title, body, ctaLabel, onCta, footnote }) => (
  <Box sx={{ minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", px: 4, py: 6, gap: 1.25 }}>
    <Box sx={{ width: 72, height: 72, borderRadius: "50%", background: "#FDF3EE", display: "flex", alignItems: "center", justifyContent: "center", mb: 0.5 }}>
      <ForumOutlinedIcon sx={{ fontSize: 32, color: BUBBLE }} />
    </Box>
    <Typography sx={{ fontSize: 17, fontWeight: 700, color: INK, lineHeight: 1.3 }}>{title}</Typography>
    <Typography sx={{ fontSize: 14, color: MUTED, lineHeight: 1.55, maxWidth: 300 }}>{body}</Typography>
    {ctaLabel && (
      <ButtonBase
        onClick={onCta}
        sx={{ mt: 1.5, px: 2.5, minHeight: 44, borderRadius: 999, background: BUBBLE, color: "#fff", fontSize: 14, fontWeight: 600, "&:hover": { background: "#A83F19" } }}
      >
        {ctaLabel}
      </ButtonBase>
    )}
    {footnote && <Typography sx={{ mt: 1, fontSize: 12, color: MUTED }}>{footnote}</Typography>}
  </Box>
);

// Shared chat body used by both the slide-over pop-up and the /messages page.
//  - compact: force single-pane (list OR thread) — used inside the narrow drawer.
//  - initialConvoId: land straight on a thread (toast / deep link).
//  - onClose: when provided, render a close (X) control.
const ChatPanel = ({ compact = false, initialConvoId = null, onClose }) => {
  const { userDbData } = useSelector((store) => store.global);

  const [fetchChats, { data, isLoading, isError, error }] = useGetMyHostChatsMutation();
  const [sendMessage, { isLoading: sending }] = useSendHostChatMessageMutation();
  const [markRead] = useMarkHostChatReadMutation();

  const [picked, setPicked] = useState(initialConvoId);
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const scrollRef = useRef(null);
  const isNarrow = useMediaQuery("(max-width:900px)");
  const singlePane = compact || isNarrow;

  const router = useRouter();
  const isAuthed = !!userDbData;
  // Distinguish genuine failures from an expired/stale session (401/403). The
  // latter is an auth problem, not a "messages are down" problem.
  const errStatus = error?.status;
  const isAuthError = errStatus === 401 || errStatus === 403;
  // Show skeletons until the first load settles — never flash empty/error while
  // the request is still pending (or before it has even started).
  const loadingList = isAuthed && (isLoading || (!data && !isError));
  const signIn = () => { onClose?.(); openAuth(); };
  const exploreHosts = () => { onClose?.(); router.push("/hosts"); };

  const convos = useMemo(() => (Array.isArray(data?.data) ? data.data : []), [data]);
  // Derived selection: explicit pick → initial → (two-pane only) newest thread.
  const selectedId = picked !== null ? picked : (initialConvoId || (!singlePane && convos.length ? convos[0]._id : null));
  const selected = useMemo(() => convos.find((c) => String(c._id) === String(selectedId)) || null, [convos, selectedId]);

  // Load + gentle poll while visible.
  useEffect(() => {
    if (!userDbData) return undefined;
    fetchChats();
    const id = setInterval(() => { if (document.visibilityState === "visible") fetchChats(); }, 20000);
    const onFocus = () => fetchChats();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(id); window.removeEventListener("focus", onFocus); };
  }, [userDbData, fetchChats]);

  // Tell the toaster which thread is on screen (so it stays quiet for it).
  useEffect(() => {
    setActiveChatConvo(selectedId ? String(selectedId) : null);
    return () => setActiveChatConvo(null);
  }, [selectedId]);

  // Keep the nav badge in sync immediately after read/send (not just the 20s poll).
  useEffect(() => {
    setUnread(convos.reduce((s, c) => s + (Number(c.userUnread) || 0), 0));
  }, [convos]);

  // Mark read when a thread is actually opened (RTK triggers only).
  useEffect(() => {
    if (selected && selected.userUnread > 0) {
      markRead({ id: selected._id }).unwrap().then(() => fetchChats()).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  // Keep newest message in view.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [selected?.chat?.length, selectedId]);

  const onSend = async () => {
    const text = draft.trim();
    if (!text || !selected) return;
    setSendError("");
    try {
      await sendMessage({ id: selected._id, message: text }).unwrap();
      setDraft("");
      fetchChats();
    } catch (e) {
      setSendError(e?.data?.error || e?.data?.message || "Could not send. Try again.");
    }
  };

  const showList = !singlePane || !selected;
  const showThread = !singlePane || !!selected;

  return (
    <Box sx={{ display: "flex", height: "100%", minHeight: 0, background: "#fff" }}>
      {/* ── list ── */}
      {showList && (
        <Box sx={{ width: { xs: "100%", md: compact ? "100%" : 340 }, borderRight: { md: compact ? "none" : `1px solid ${LINE}` }, display: "flex", flexDirection: "column", flexShrink: 0, minHeight: 0 }}>
          <Box sx={{ px: 2, py: 1.75, borderBottom: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontWeight: 700, fontSize: 18, color: INK }}>Messages</Typography>
            {onClose && <IconButton aria-label="Close messages" onClick={onClose} sx={{ minWidth: 40, minHeight: 40 }}><CloseIcon /></IconButton>}
          </Box>
          <Box sx={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
            {/* 1 — Guest: never call the authed API; invite sign-in. */}
            {!isAuthed && (
              <StatePane
                title="Connect with your next host."
                body="Sign in to start conversations with our hosts and keep all your messages in one place."
                ctaLabel="Sign in to continue"
                onCta={signIn}
              />
            )}

            {/* 2 — Loading: skeleton cards (no empty/error flash). */}
            {isAuthed && loadingList && (
              <Box aria-busy="true" aria-label="Loading conversations">
                {[0, 1, 2, 3].map((i) => (
                  <Box key={i} sx={{ px: 2, py: 1.5, display: "flex", gap: 1.25, borderBottom: "1px solid #F1EADF" }}>
                    <Skeleton variant="circular" width={40} height={40} sx={{ flexShrink: 0 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Skeleton variant="text" width="45%" height={18} />
                      <Skeleton variant="text" width="80%" height={16} />
                    </Box>
                  </Box>
                ))}
              </Box>
            )}

            {/* 3 — Expired / invalid session: an auth problem, not an outage. */}
            {isAuthed && !loadingList && isError && isAuthError && (
              <StatePane
                title="Your session has expired."
                body="Please sign in again to see your conversations with hosts."
                ctaLabel="Sign in to continue"
                onCta={signIn}
              />
            )}

            {/* 4 — Genuine failure: offer retry, never pretend conversations vanished. */}
            {isAuthed && !loadingList && isError && !isAuthError && (
              <StatePane
                title="Messages are temporarily unavailable."
                body="We couldn’t connect to your conversations right now. Please try again."
                ctaLabel="Try again"
                onCta={() => fetchChats()}
              />
            )}

            {/* 5 — Logged in, no conversations yet: welcoming empty state. */}
            {isAuthed && !loadingList && !isError && convos.length === 0 && (
              <StatePane
                title="Every journey starts with a hello."
                body="Connect with our hosts, ask questions and get to know the people behind your next adventure. Your conversations will appear here."
                ctaLabel="Explore our hosts"
                onCta={exploreHosts}
                footnote="No conversations yet."
              />
            )}

            {/* 6 — Conversation list. */}
            {isAuthed && !loadingList && !isError && convos.map((c) => {
              const last = c.chat?.length ? c.chat[c.chat.length - 1] : null;
              const active = String(c._id) === String(selectedId);
              return (
                <ButtonBase
                  key={c._id}
                  onClick={() => setPicked(c._id)}
                  aria-label={`Open conversation with ${c.host?.name || "host"}${c.userUnread ? ", unread" : ""}`}
                  aria-current={active ? "true" : undefined}
                  sx={{ width: "100%", justifyContent: "flex-start", textAlign: "left", px: 2, py: 1.5, display: "flex", gap: 1.25, background: active ? "#F9F6EF" : "transparent", borderBottom: "1px solid #F1EADF", transition: "background .15s ease", "&:hover": { background: "#F9F6EF" } }}
                >
                  <Box sx={{ width: 40, height: 40, borderRadius: "50%", background: "#E7E0D3", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
                    {c.host?.logo
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={c.host.logo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <Typography sx={{ fontWeight: 700, color: "#6E6355" }}>{(c.host?.name || "H").slice(0, 1)}</Typography>}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                      <Typography noWrap sx={{ fontSize: 14, fontWeight: 600, color: INK }}>{c.host?.name || "Host"}</Typography>
                      <Typography sx={{ fontSize: 11, color: MUTED, flexShrink: 0 }}>{last ? fmtTime(last.timeStamp).split(",")[0] : ""}</Typography>
                    </Box>
                    <Typography noWrap sx={{ fontSize: 13, color: c.userUnread ? INK : MUTED, fontWeight: c.userUnread ? 600 : 400 }}>
                      {last?.Message || "No messages yet"}
                    </Typography>
                  </Box>
                  {c.userUnread ? <Box sx={{ alignSelf: "center", width: 9, height: 9, borderRadius: "50%", background: ORANGE, flexShrink: 0 }} /> : null}
                </ButtonBase>
              );
            })}
          </Box>
        </Box>
      )}

      {/* ── thread ── */}
      {showThread && (
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, minHeight: 0 }}>
          {!selected ? (
            <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: 3 }}>
              <Typography sx={{ fontSize: 14, color: MUTED }}>Select a conversation to read and reply.</Typography>
            </Box>
          ) : (
            <>
              <Box sx={{ px: 1.5, py: 1.25, borderBottom: `1px solid ${LINE}`, display: "flex", alignItems: "center", gap: 0.5 }}>
                {singlePane && (
                  <IconButton aria-label="Back to conversations" onClick={() => setPicked("")} sx={{ minWidth: 40, minHeight: 40 }}><ArrowBackIosNewIcon sx={{ fontSize: 18 }} /></IconButton>
                )}
                <Typography sx={{ fontWeight: 700, fontSize: 15, color: INK, flex: 1, minWidth: 0 }} noWrap>{selected.host?.name || "Host"}</Typography>
                {onClose && <IconButton aria-label="Close messages" onClick={onClose} sx={{ minWidth: 40, minHeight: 40 }}><CloseIcon /></IconButton>}
              </Box>

              <Box ref={scrollRef} sx={{ flex: 1, overflowY: "auto", px: 2, py: 2, display: "flex", flexDirection: "column", gap: 1, minHeight: 0 }}>
                {(selected.chat || []).map((m, i) => {
                  const mine = m.MessageBy === "user";
                  return (
                    <Box key={m._id || i} sx={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "80%" }}>
                      <Box sx={{ px: 1.5, py: 1, borderRadius: 2, background: mine ? BUBBLE : "#F1EADF", color: mine ? "#fff" : INK, fontSize: 14, lineHeight: 1.45, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                        {m.Message}
                      </Box>
                      <Typography sx={{ fontSize: 11, color: MUTED, mt: 0.25, textAlign: mine ? "right" : "left" }}>{fmtTime(m.timeStamp)}</Typography>
                    </Box>
                  );
                })}
              </Box>

              <Box sx={{ borderTop: `1px solid ${LINE}`, p: 1.25 }}>
                {sendError && <Typography sx={{ fontSize: 12, color: "#B23A2A", px: 0.5, pb: 0.5 }}>{sendError}</Typography>}
                <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
                  <TextField
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }}
                    placeholder="Write a message…"
                    aria-label="Message"
                    multiline
                    maxRows={4}
                    fullWidth
                    size="small"
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3, background: "#fff", fontSize: 14, color: INK } }}
                  />
                  <IconButton aria-label="Send message" onClick={onSend} disabled={sending || !draft.trim()} sx={{ minWidth: 44, minHeight: 44, background: ORANGE, color: "#fff", "&:hover": { background: "#cf551f" }, "&.Mui-disabled": { background: "#E7E0D3", color: "#C7BBA8" } }}>
                    {sending ? <CircularProgress size={18} color="inherit" /> : <SendIcon sx={{ fontSize: 18 }} />}
                  </IconButton>
                </Box>
                <Typography sx={{ fontSize: 11, color: MUTED, mt: 0.5, px: 0.5 }}>
                  For your safety, contact details shared in chat are moderated.
                </Typography>
              </Box>
            </>
          )}
        </Box>
      )}
    </Box>
  );
};

export default ChatPanel;
