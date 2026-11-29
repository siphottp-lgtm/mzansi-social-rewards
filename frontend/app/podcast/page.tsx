"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MzansiBrandMark, WatermarkBackdrop } from "../../components/CommonUpgrade";
import "../../styles/common-upgrade.css";

interface PodcastNote {
  id: string;
  speaker: string;
  message: string;
  time: string;
}

export default function PodcastPage() {
  const router = useRouter();
  const [roomTitle, setRoomTitle] = useState("Soshanguve & Mzansi Community Live");
  const [isLive, setIsLive] = useState(false);
  const [micMuted, setMicMuted] = useState(true);
  const [noteInput, setNoteInput] = useState("");
  const [notes, setNotes] = useState<PodcastNote[]>([
    {
      id: "1",
      speaker: "Host • Mzansi",
      message: "Welcome to Freedom Chatter Live Podcast. Share your thoughts on community projects and local spaces.",
      time: "Live room ready",
    },
  ]);

  function handleLogout() {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("token");
        localStorage.removeItem("authToken");
        localStorage.removeItem("mzansi_token");
        localStorage.removeItem("mzansi_user");
        sessionStorage.clear();
      } catch {}
    }
    router.push("/login");
  }

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    setNotes((prev) => [
      {
        id: String(Date.now()),
        speaker: isLive ? "Live Host" : "Listener",
        message: trimmed,
        time: "Just now",
      },
      ...prev,
    ]);
    setNoteInput("");
  }

  return (
    <div
      className="mz-common-app mz-home-page"
      style={{
        display: "block",
        maxWidth: "100%",
        minHeight: "100dvh",
        position: "relative",
        overflowX: "hidden",
        paddingBottom: 96,
        background: "transparent",
      }}
    >
      <WatermarkBackdrop image="/images/adv-zuma.jpg" />

      <div
        className="mz-content"
        style={{
          maxWidth: 920,
          width: "100%",
          margin: "0 auto",
          position: "relative",
          zIndex: 2,
        }}
      >
        <div className="mz-flag-strip" />
        <header
          className="mz-topbar"
          style={{
            height: "auto",
            minHeight: 60,
            padding: "10px 14px",
            flexWrap: "wrap",
            gap: 8,
            background: "rgba(255, 255, 255, 0.88)",
            backdropFilter: "blur(8px)",
          }}
        >
          <MzansiBrandMark title="Live Podcast" subtitle="Freedom Chatter Audio" />
          <nav className="mz-top-actions" style={{ gap: 8, flexWrap: "wrap" }}>
            <Link href="/" className="mz-action" style={{ fontSize: 12, fontWeight: 700, color: "#0b0f14" }}>
              Home
            </Link>
            <Link href="/dashboard" className="mz-action" style={{ fontSize: 12, fontWeight: 700, color: "#0b0f14" }}>
              Feed
            </Link>
            <Link href="/friends" className="mz-action" style={{ fontSize: 12, fontWeight: 700, color: "#0b0f14" }}>
              Friends
            </Link>
            <Link href="/messages" className="mz-action" style={{ fontSize: 12, fontWeight: 700, color: "#0b0f14" }}>
              Messages
            </Link>
            <Link href="/profile" className="mz-action" style={{ fontSize: 12, fontWeight: 700, color: "#0b0f14" }}>
              Profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="mz-follow"
              style={{ marginLeft: 0, fontSize: 11, fontWeight: 700 }}
            >
              Log out
            </button>
          </nav>
        </header>

        <main style={{ padding: "20px 14px", display: "grid", gap: 16 }}>
          <section
            style={{
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(10px)",
              borderRadius: 16,
              padding: 18,
              border: "1px solid rgba(0, 119, 73, 0.3)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div>
                <span
                  style={{
                    display: "inline-block",
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "3px 9px",
                    borderRadius: 9999,
                    background: isLive ? "#dc2626" : "#e5e7eb",
                    color: isLive ? "#fff" : "#111827",
                  }}
                >
                  {isLive ? "LIVE ON AIR" : "STANDBY"}
                </span>
                <h1 style={{ margin: "8px 0 4px", fontSize: 22, fontWeight: 800, color: "#0b0f14" }}>
                  {roomTitle}
                </h1>
                <p style={{ margin: 0, fontSize: 12, color: "#374151" }}>
                  Start a live community broadcast or join the conversation with fellow members.
                </p>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setIsLive((v) => !v)}
                  className="mz-primary"
                  style={{
                    padding: "9px 14px",
                    background: isLive ? "#b91c1c" : "#007749",
                  }}
                >
                  {isLive ? "End Broadcast" : "Go Live"}
                </button>
                <button
                  type="button"
                  onClick={() => setMicMuted((m) => !m)}
                  className="mz-follow"
                  style={{ marginLeft: 0, padding: "9px 12px", fontWeight: 700 }}
                >
                  {micMuted ? "Unmute Mic" : "Mute Mic"}
                </button>
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, marginBottom: 4, color: "#374151" }}>
                Podcast Topic / Room Title
              </label>
              <input
                type="text"
                value={roomTitle}
                onChange={(e) => setRoomTitle(e.target.value)}
                style={{
                  width: "100%",
                  border: "1px solid #d1d5db",
                  borderRadius: 10,
                  padding: "8px 12px",
                  fontSize: 13,
                  background: "#fff",
                  color: "#111827",
                }}
              />
            </div>
          </section>

          <section
            style={{
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(10px)",
              borderRadius: 16,
              padding: 18,
              border: "1px solid rgba(0, 119, 73, 0.25)",
            }}
          >
            <h2 style={{ margin: "0 0 10px", fontSize: 16, fontWeight: 800, color: "#0b0f14" }}>
              Live Listener Notes & Show Rundown
            </h2>
            <form onSubmit={handleAddNote} style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Post a live question, shoutout, or topic note..."
                style={{
                  flex: "1 1 220px",
                  border: "1px solid #d1d5db",
                  borderRadius: 10,
                  padding: "8px 12px",
                  fontSize: 13,
                  background: "#fff",
                  color: "#111827",
                }}
              />
              <button type="submit" className="mz-primary" style={{ padding: "8px 14px" }}>
                Send Note
              </button>
            </form>

            <div style={{ display: "grid", gap: 10 }}>
              {notes.map((n) => (
                <div
                  key={n.id}
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 12,
                    padding: 12,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
                    <strong style={{ color: "#005c38" }}>{n.speaker}</strong>
                    <span>{n.time}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: "#111827" }}>{n.message}</p>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
