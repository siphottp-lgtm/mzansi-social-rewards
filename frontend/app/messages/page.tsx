"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CommonUpgrade, type MzansiUser } from "../../components/CommonUpgrade";
import { fetchSharedMembers, makeInitials, SHARED_STORAGE_KEYS } from "../../lib/api";

interface ChatMessage {
  id: string;
  sender: string;
  isMe: boolean;
  text: string;
  time: string;
}

interface ChatThread {
  id: string;
  memberName: string;
  handle: string;
  initials: string;
  role: string;
  color?: "" | "green" | "pink" | "blue";
  avatarUrl?: string;
  unread: number;
  messages: ChatMessage[];
}

const MESSAGES_STORAGE_KEY = SHARED_STORAGE_KEYS.messages || "mzansi_messages_v1";
const PROFILE_STORAGE_KEY = SHARED_STORAGE_KEYS.profile || "mzansi_profile_v1";
const MEMBER_STORAGE_KEYS = [
  SHARED_STORAGE_KEYS.members,
  "mzansi_registered_members",
  "mzansi_members",
  "mzansi_users",
].filter(Boolean);

const DEFAULT_USER: MzansiUser = {
  id: "me",
  name: "ndtki9rm",
  handle: "@ndtki9rm",
  initials: "ND",
  avatarColor: "green",
};

function buildProfileHref(userId: string, name: string) {
  return `/profile?userId=${encodeURIComponent(userId)}&name=${encodeURIComponent(name)}`;
}

function normalizeMemberThreads(rawList: unknown[]): ChatThread[] {
  const seen = new Set<string>();
  const threads: ChatThread[] = [];

  for (let idx = 0; idx < rawList.length; idx += 1) {
    const entry = rawList[idx];
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;

    const rawName =
      (typeof item.memberName === "string" && item.memberName) ||
      (typeof item.fullName === "string" && item.fullName) ||
      (typeof item.name === "string" && item.name) ||
      "";
    const name = rawName.trim();
    if (!name) continue;

    const id = String(item.id ?? item.userId ?? item.handle ?? name.toLowerCase().replace(/\s+/g, "-"));
    if (seen.has(id)) continue;
    seen.add(id);

    const handle =
      (typeof item.handle === "string" && item.handle.trim()) ||
      `@${name.toLowerCase().replace(/[^a-z0-9_]/g, "") || "member"}`;
    const role =
      (typeof item.role === "string" && item.role.trim()) ||
      (typeof item.bio === "string" && item.bio.trim()) ||
      "Community Member";
    const initials =
      (typeof item.initials === "string" && item.initials.trim().slice(0, 2).toUpperCase()) ||
      makeInitials(name);
    const color =
      item.color === "green" || item.color === "pink" || item.color === "blue" || item.color === ""
        ? item.color
        : (["green", "pink", "blue", ""] as const)[idx % 4];
    const rawAvatar = (item as any).avatarUrl || item.avatar;

    const msgs: ChatMessage[] = Array.isArray((item as any).messages)
      ? (item as any).messages
          .filter((m: any): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
          .map((m: any, mIdx: number) => ({
            id: String(m.id ?? `${id}-msg-${mIdx}`),
            sender: typeof m.sender === "string" && m.sender.trim() ? m.sender.trim() : name,
            isMe: Boolean(m.isMe),
            text: typeof m.text === "string" ? m.text : "",
            time: typeof m.time === "string" && m.time.trim() ? m.time.trim() : "Recently",
          }))
      : [];

    threads.push({
      id,
      memberName: name,
      handle,
      initials,
      role,
      color,
      avatarUrl: typeof rawAvatar === "string" && rawAvatar.trim() ? rawAvatar.trim() : undefined,
      unread: typeof (item as any).unread === "number" ? (item as any).unread : 0,
      messages: msgs,
    });
  }

  return threads;
}

function readStoredThreads(): ChatThread[] {
  if (typeof window === "undefined") return [];
  try {
    const rawSaved = window.localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (rawSaved) {
      const parsed = JSON.parse(rawSaved) as unknown;
      if (Array.isArray(parsed)) {
        const normalized = normalizeMemberThreads(parsed);
        if (normalized.length > 0) return normalized;
      }
    }
  } catch {}

  const collected: unknown[] = [];
  for (const key of MEMBER_STORAGE_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) collected.push(...parsed);
      else if (parsed && typeof parsed === "object" && Array.isArray((parsed as any).members)) {
        collected.push(...(parsed as any).members);
      }
    } catch {}
  }

  return normalizeMemberThreads(collected);
}

export default function MessagesPage() {
  const [currentUser, setCurrentUser] = useState<MzansiUser>(DEFAULT_USER);
  const [threads, setThreads] = useState<ChatThread[]>(() => readStoredThreads());
  const [activeId, setActiveId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [draft, setDraft] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const rawProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (rawProfile) {
        const p = JSON.parse(rawProfile);
        const name = p?.fullName || p?.name || "ndtki9rm";
        setCurrentUser((prev) => ({
          ...prev,
          id: String(p?.id || "me"),
          name,
          handle: p?.handle ? `@${String(p.handle).replace(/^@/, "")}` : "@ndtki9rm",
          initials: makeInitials(name),
          avatar: p?.avatarUrl || p?.avatar,
          avatarUrl: p?.avatarUrl || p?.avatar,
        }));
      }
    } catch {}
  }, []);

  const syncMembersIntoThreads = useCallback(async () => {
    const stored = readStoredThreads();
    let apiMembers: unknown[] = [];
    try {
      const res = await fetchSharedMembers();
      if (Array.isArray(res)) apiMembers = res;
    } catch {}

    const combined = normalizeMemberThreads([...stored, ...apiMembers]);
    setThreads((prev) => {
      const byId = new Map<string, ChatThread>();
      for (const t of combined) byId.set(t.id, t);
      for (const p of prev) {
        const existing = byId.get(p.id);
        if (existing) {
          byId.set(p.id, {
            ...existing,
            messages: p.messages.length > existing.messages.length ? p.messages : existing.messages,
            unread: p.unread,
          });
        } else {
          byId.set(p.id, p);
        }
      }
      const nextList = Array.from(byId.values());
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(nextList));
        } catch {}
      }
      return nextList;
    });
  }, []);

  useEffect(() => {
    void syncMembersIntoThreads();
  }, [syncMembersIntoThreads]);

  useEffect(() => {
    if (typeof window === "undefined" || threads.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("userId");
    const targetName = params.get("name");
    if (targetId) {
      const match = threads.find((t) => String(t.id) === targetId);
      if (match) {
        setActiveId(match.id);
        return;
      }
    }
    if (targetName) {
      const match = threads.find((t) => t.memberName.toLowerCase() === targetName.toLowerCase());
      if (match) {
        setActiveId(match.id);
        return;
      }
    }
    if (!activeId) {
      setActiveId(threads[0].id);
    }
  }, [threads, activeId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(threads));
    } catch {}
  }, [threads]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.memberName.toLowerCase().includes(q) ||
        t.handle.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q)
    );
  }, [threads, searchQuery]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeId) || filteredThreads[0] || null,
    [threads, filteredThreads, activeId]
  );

  const handleSelectThread = (id: string) => {
    setActiveId(id);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || !activeThread) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: currentUser.name || "Me",
      isMe: true,
      text: clean,
      time: nowLabel,
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, unread: 0, messages: [...t.messages, newMsg] }
          : t
      )
    );
    setDraft("");
  };

  return (
    <CommonUpgrade
      currentUser={currentUser}
      showFeed={false}
      pageTitle="Direct Messages"
      pageSubtitle="Connect directly with members across your community spaces."
      watermarkKey="image2"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: 14,
          alignItems: "start",
        }}
      >
        <section
          className="mz-glass-card"
          style={{ padding: 14, borderRadius: 16, display: "grid", gap: 12 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <strong style={{ fontSize: 14, color: "#007749" }}>Conversations ({filteredThreads.length})</strong>
            <Link href="/friends" className="mz-follow" style={{ fontSize: 12, textDecoration: "none" }}>
              Find Members
            </Link>
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search member or @handle..."
            style={{
              width: "100%",
              padding: "9px 12px",
              borderRadius: 10,
              border: "1px solid rgba(0, 119, 73, 0.28)",
              background: "rgba(255, 255, 255, 0.9)",
              fontSize: 13,
            }}
          />

          <div style={{ display: "grid", gap: 8, maxHeight: 420, overflowY: "auto" }}>
            {filteredThreads.length === 0 ? (
              <div style={{ padding: "18px 8px", fontSize: 12, color: "rgba(11, 15, 20, 0.65)" }}>
                No matching members found. Visit{" "}
                <Link href="/friends" style={{ color: "#007749", fontWeight: 700 }}>
                  Friends
                </Link>{" "}
                to browse community members.
              </div>
            ) : (
              filteredThreads.map((t) => {
                const isSelected = activeThread?.id === t.id;
                const lastMsg = t.messages[t.messages.length - 1];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectThread(t.id)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 12px",
                      borderRadius: 12,
                      cursor: "pointer",
                      border: isSelected ? "1.5px solid #007749" : "1px solid rgba(0, 0, 0, 0.09)",
                      background: isSelected ? "rgba(0, 119, 73, 0.1)" : "rgba(255, 255, 255, 0.78)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      {t.avatarUrl ? (
                        <img
                          src={t.avatarUrl}
                          alt={t.memberName}
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: "9999px",
                            objectFit: "cover",
                            border: "2px solid #007749",
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: "9999px",
                            background: "#007749",
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: 12,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {t.initials}
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#0b0f14" }}>
                          {t.memberName}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "rgba(11, 15, 20, 0.65)",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {lastMsg ? lastMsg.text : t.handle}
                        </div>
                      </div>
                    </div>

                    {t.unread > 0 && (
                      <span
                        style={{
                          background: "#007749",
                          color: "#fff",
                          borderRadius: 9999,
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "2px 8px",
                          flexShrink: 0,
                        }}
                      >
                        {t.unread}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section
          className="mz-glass-card"
          style={{ padding: 14, borderRadius: 16, display: "grid", gap: 12, minHeight: 360 }}
        >
          {activeThread ? (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  paddingBottom: 10,
                  borderBottom: "1px solid rgba(0, 119, 73, 0.16)",
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#0b0f14" }}>
                    {activeThread.memberName}
                  </div>
                  <div style={{ fontSize: 11, color: "#007749", fontWeight: 600 }}>
                    {activeThread.handle} • {activeThread.role}
                  </div>
                </div>
                <Link
                  href={buildProfileHref(activeThread.id, activeThread.memberName)}
                  className="mz-follow"
                  style={{ fontSize: 12, textDecoration: "none" }}
                >
                  View Profile
                </Link>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 8,
                  maxHeight: 320,
                  overflowY: "auto",
                  padding: "4px 2px",
                  alignContent: "start",
                }}
              >
                {activeThread.messages.length === 0 ? (
                  <div
                    style={{
                      padding: "28px 12px",
                      textAlign: "center",
                      fontSize: 12,
                      color: "rgba(11, 15, 20, 0.62)",
                    }}
                  >
                    Start a conversation with <strong>{activeThread.memberName}</strong> below.
                  </div>
                ) : (
                  activeThread.messages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        justifySelf: m.isMe ? "end" : "start",
                        maxWidth: "82%",
                        background: m.isMe ? "#007749" : "rgba(255, 255, 255, 0.92)",
                        color: m.isMe ? "#fff" : "#0b0f14",
                        border: m.isMe ? "none" : "1px solid rgba(0, 119, 73, 0.22)",
                        borderRadius: 14,
                        padding: "9px 13px",
                      }}
                    >
                      <div style={{ fontSize: 13, lineHeight: 1.4 }}>{m.text}</div>
                      <div
                        style={{
                          marginTop: 4,
                          fontSize: 10,
                          opacity: m.isMe ? 0.85 : 0.6,
                          textAlign: "right",
                        }}
                      >
                        {m.time}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSend} style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeThread.memberName}...`}
                  required
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid rgba(0, 119, 73, 0.3)",
                    background: "#fff",
                    fontSize: 13,
                  }}
                />
                <button type="submit" className="mz-follow" style={{ fontWeight: 700 }}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <div style={{ padding: "24px 8px", fontSize: 12, color: "rgba(11, 15, 20, 0.65)" }}>
              Select a member on the left to start messaging.
            </div>
          )}
        </section>
      </div>
    </CommonUpgrade>
  );
}
