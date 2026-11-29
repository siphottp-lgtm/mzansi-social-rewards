"use client";

import React, { useEffect, useState } from "react";
import { CommonUpgrade, type MzansiUser } from "../../components/CommonUpgrade";
import { makeInitials, SHARED_STORAGE_KEYS } from "../../lib/api";

interface BusinessPageItem {
  id: string;
  title: string;
  category: string;
  location: string;
  summary: string;
  owner: string;
  followersCount: number;
  following: boolean;
}

const PAGES_STORAGE_KEY = "mzansi_business_pages_v1";
const PROFILE_STORAGE_KEY = SHARED_STORAGE_KEYS.profile || "mzansi_profile_v1";

const SEED_PAGES: BusinessPageItem[] = [
  {
    id: "pg-kasic-official",
    title: "KASIC Micro-Commerce",
    category: "Business Page",
    location: "Soshanguve / Gauteng",
    summary: "Mobile-first commerce, local merchants, and community rewards.",
    owner: "ndtki9rm",
    followersCount: 58,
    following: true,
  },
  {
    id: "pg-sosh-radio",
    title: "Township Creators Studio",
    category: "Media & Podcast",
    location: "South Africa",
    summary: "Live shows, interviews, and storytelling from local voices.",
    owner: "ndtki9rm",
    followersCount: 33,
    following: false,
  },
];

export default function BusinessPagesRoute() {
  const [currentUser, setCurrentUser] = useState<MzansiUser>({
    id: "me",
    name: "ndtki9rm",
    handle: "@ndtki9rm",
    initials: "ND",
    avatarColor: "green",
  });
  const [pages, setPages] = useState<BusinessPageItem[]>(SEED_PAGES);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Business Page");
  const [location, setLocation] = useState("Soshanguve, South Africa");
  const [summary, setSummary] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const rawProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (rawProfile) {
        const p = JSON.parse(rawProfile);
        const uName = p?.fullName || p?.name || "ndtki9rm";
        setCurrentUser((prev) => ({
          ...prev,
          name: uName,
          handle: p?.handle ? `@${String(p.handle).replace(/^@/, "")}` : "@ndtki9rm",
          initials: makeInitials(uName),
          avatar: p?.avatarUrl || p?.avatar,
          avatarUrl: p?.avatarUrl || p?.avatar,
        }));
      }
    } catch {}

    try {
      const rawPages = window.localStorage.getItem(PAGES_STORAGE_KEY);
      if (rawPages) {
        const parsed = JSON.parse(rawPages);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPages(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(pages));
    } catch {}
  }, [pages]);

  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanSummary = summary.trim();
    if (!cleanTitle) return;

    const newPage: BusinessPageItem = {
      id: `pg-${Date.now()}`,
      title: cleanTitle,
      category: category.trim() || "Business Page",
      location: location.trim() || "South Africa",
      summary: cleanSummary || "Official business and community page.",
      owner: currentUser.name || "ndtki9rm",
      followersCount: 1,
      following: true,
    };

    setPages((prev) => [newPage, ...prev]);
    setTitle("");
    setSummary("");
    setStatusMsg(`Published page "${cleanTitle}".`);
  };

  const toggleFollowPage = (id: string) => {
    setPages((prev) =>
      prev.map((pg) => {
        if (pg.id !== id) return pg;
        const nextFollow = !pg.following;
        return {
          ...pg,
          following: nextFollow,
          followersCount: Math.max(1, pg.followersCount + (nextFollow ? 1 : -1)),
        };
      })
    );
  };

  return (
    <CommonUpgrade
      currentUser={currentUser}
      showFeed={false}
      pageTitle="Business & Creator Pages"
      pageSubtitle="Launch a page for your business, brand, or service and grow local followers."
      watermarkKey="image3"
    >
      <div style={{ display: "grid", gap: 14 }}>
        {statusMsg && (
          <div
            role="status"
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: "rgba(255, 255, 255, 0.94)",
              border: "1px solid #007749",
              fontSize: 12,
              fontWeight: 700,
              color: "#005c38",
            }}
          >
            {statusMsg}
          </div>
        )}

        <form
          onSubmit={handleCreatePage}
          className="mz-glass-card"
          style={{ padding: 16, borderRadius: 16, display: "grid", gap: 10 }}
        >
          <strong style={{ fontSize: 14, color: "#007749" }}>Create a Business or Brand Page</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Business or page name"
              required
              style={{
                padding: "9px 12px",
                borderRadius: 10,
                border: "1px solid rgba(0, 119, 73, 0.3)",
                background: "#fff",
                fontSize: 13,
              }}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                padding: "9px 12px",
                borderRadius: 10,
                border: "1px solid rgba(0, 119, 73, 0.3)",
                background: "#fff",
                fontSize: 13,
              }}
            >
              <option value="Business Page">Business Page</option>
              <option value="Local Shop & Retail">Local Shop & Retail</option>
              <option value="Services & Consulting">Services & Consulting</option>
              <option value="Media & Podcast">Media & Podcast</option>
            </select>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g., Soshanguve)"
              style={{
                padding: "9px 12px",
                borderRadius: 10,
                border: "1px solid rgba(0, 119, 73, 0.3)",
                background: "#fff",
                fontSize: 13,
              }}
            />
          </div>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Describe what your business or page offers..."
            rows={2}
            style={{
              width: "100%",
              padding: "9px 12px",
              borderRadius: 10,
              border: "1px solid rgba(0, 119, 73, 0.3)",
              background: "#fff",
              fontSize: 13,
            }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="mz-follow" style={{ fontWeight: 700 }}>
              Publish Page
            </button>
          </div>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 12 }}>
          {pages.map((pg) => (
            <article
              key={pg.id}
              className="mz-glass-card"
              style={{ padding: 14, borderRadius: 16, display: "grid", gap: 8, alignContent: "space-between" }}
            >
              <div style={{ display: "grid", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#007749" }}>{pg.category}</span>
                  <span style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.65)" }}>
                    {pg.followersCount} followers
                  </span>
                </div>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#0b0f14" }}>{pg.title}</h2>
                <div style={{ fontSize: 11, fontWeight: 600, color: "rgba(11, 15, 20, 0.68)" }}>{pg.location}</div>
                <p style={{ margin: 0, fontSize: 12, lineHeight: 1.45, color: "rgba(11, 15, 20, 0.78)" }}>
                  {pg.summary}
                </p>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 6 }}>
                <span style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.6)" }}>By @{pg.owner}</span>
                <button
                  type="button"
                  className={pg.following ? "mz-follow followed" : "mz-follow"}
                  onClick={() => toggleFollowPage(pg.id)}
                >
                  {pg.following ? "Following" : "Follow"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </CommonUpgrade>
  );
}
