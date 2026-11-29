"use client";

import React from "react";
import Link from "next/link";
import { MzansiBrandMark, SwipeUpTaskbar, WatermarkBackdrop } from "../components/CommonUpgrade";
import "../styles/common-upgrade.css";

export default function HomePage() {
  return (
    <div
      className="mz-common-app mz-home-page"
      style={{
        display: "block",
        maxWidth: "100%",
        position: "relative",
        minHeight: "100dvh",
        paddingBottom: 140,
        overflowX: "hidden",
        background: "transparent",
      }}
    >
      <WatermarkBackdrop image="/images/jacinta.jpg" />

      <div
        className="mz-content"
        style={{
          maxWidth: 1040,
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
            gap: 10,
            background: "rgba(255, 255, 255, 0.86)",
            backdropFilter: "blur(8px)",
          }}
        >
          <MzansiBrandMark />
          <div className="mz-top-actions" style={{ gap: 8, flexWrap: "wrap" }}>
            <Link
              href="/dashboard"
              className="mz-action"
              style={{ fontSize: 12, fontWeight: 700, color: "#0b0f14", padding: "6px 8px" }}
            >
              Feed
            </Link>
            <Link
              href="/login"
              className="mz-action"
              style={{ fontSize: 12, fontWeight: 700, color: "#0b0f14", padding: "6px 8px" }}
            >
              Log in
            </Link>
            <Link href="/register" className="mz-primary" style={{ padding: "8px 12px", fontSize: 12 }}>
              Join 🇿🇦 mzansi →
            </Link>
          </div>
        </header>

        <main style={{ padding: "24px 14px 48px", display: "grid", placeItems: "center" }}>
          <section
            className="mz-banner"
            style={{
              width: "100%",
              maxWidth: 640,
              padding: "24px 18px",
              textAlign: "center",
              borderRadius: 16,
              background: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(0, 119, 73, 0.35)",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.08)",
            }}
          >
            <h1
              style={{
                margin: "0 0 8px",
                fontSize: "clamp(1.85rem, 7vw, 2.8rem)",
                fontWeight: 800,
                lineHeight: 1.12,
                color: "#0b0f14",
              }}
            >
              Mzansi
            </h1>

            <p
              style={{
                margin: "0 auto 20px",
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: "0.02em",
                color: "#005c38",
              }}
            >
              The People Shall Govern - Freedom Chatter
            </p>

            <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
              <Link href="/register" className="mz-primary" style={{ padding: "10px 16px", fontSize: 13 }}>
                Join 🇿🇦 mzansi →
              </Link>
              <Link
                href="/login"
                className="mz-follow"
                style={{
                  marginLeft: 0,
                  padding: "10px 16px",
                  fontSize: 13,
                  fontWeight: 700,
                  background: "rgba(255, 255, 255, 0.85)",
                  borderColor: "#007749",
                  color: "#0b0f14",
                }}
              >
                Log in
              </Link>
              <Link
                href="/dashboard"
                className="mz-follow"
                style={{
                  marginLeft: 0,
                  padding: "10px 16px",
                  fontSize: 13,
                  fontWeight: 700,
                  background: "rgba(255, 255, 255, 0.85)",
                  borderColor: "#ffb81c",
                  color: "#0b0f14",
                }}
              >
                Open Feed
              </Link>
            </div>
          </section>
        </main>
      </div>

      <SwipeUpTaskbar />

      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 64,
          zIndex: 44,
          textAlign: "center",
          padding: "6px 12px",
          background: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(8px)",
          borderTop: "1px solid rgba(0, 119, 73, 0.35)",
          borderBottom: "1px solid rgba(0, 119, 73, 0.2)",
          fontSize: 12,
          fontWeight: 800,
          color: "#0b0f14",
        }}
      >
        Tribute to Mrs. Jacinta ZM Zuma
      </div>

      <div className="mz-flag-marquee" role="region" aria-label="Community Banner">
        <div className="mz-flag-marquee-track">
          <span>🇿🇦 Freedom Chatter • People Shall Govern</span>
          <span>★ Together We Can Do It • Mzansi Community Network</span>
          <span>🇿🇦 Freedom Chatter • People Shall Govern</span>
        </div>
      </div>
    </div>
  );
}
