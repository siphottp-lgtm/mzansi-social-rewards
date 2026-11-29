"use client";

import React, { useEffect, useState } from "react";
import { CommonUpgrade, type MzansiUser } from "../../components/CommonUpgrade";
import { makeInitials, SHARED_STORAGE_KEYS } from "../../lib/api";

interface CommunityGroup {
  id: string;
  name: string;
  category: string;
  description: string;
  creator: string;
  membersCount: number;
  joined: boolean;
}

const GROUPS_STORAGE_KEY = "mzansi_groups_v1";
const PROFILE_STORAGE_KEY = SHARED_STORAGE_KEYS.profile || "mzansi_profile_v1";

const SEED_GROUPS: CommunityGroup[] = [
  {
    id: "grp-soshanguve-builders",
    name: "Soshanguve Builders & Creators",
    category: "Member Group",
    description: "Local founders, developers, and creatives collaborating on community projects.",
    creator: "ndtki9rm",
    membersCount: 24,
    joined: true,
  },
  {
    id: "grp-kasic-web3",
    name: "KASIC & $Sosh Circle",
    category: "Community Hub",
    description: "Discuss micro-commerce, token mechanics, and member-led initiatives.",
    creator: "ndtki9rm",
    membersCount: 41,
    joined: false,
  },
];

export default function GroupsPage() {
  const [currentUser, setCurrentUser] = useState<MzansiUser>({
    id: "me",
    name: "ndtki9rm",
    handle: "@ndtki9rm",
    initials: "ND",
    avatarColor: "green",
  });
  const [groups, setGroups] = useState<CommunityGroup[]>(SEED_GROUPS);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Member Group");
  const [description, setDescription] = useState("");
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
      const rawGroups = window.localStorage.getItem(GROUPS_STORAGE_KEY);
      if (rawGroups) {
        const parsed = JSON.parse(rawGroups);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGroups(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups));
    } catch {}
  }, [groups]);

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanDesc = description.trim();
    if (!cleanName) return;

    const newGroup: CommunityGroup = {
      id: `grp-${Date.now()}`,
      name: cleanName,
      category: category.trim() || "Member Group",
      description: cleanDesc || "Member-created community group.",
      creator: currentUser.name || "ndtki9rm",
      membersCount: 1,
      joined: true,
    };

    setGroups((prev) => [newGroup, ...prev]);
    setName("");
    setDescription("");
    setStatusMsg(`Created group "${cleanName}".`);
  };

  const toggleJoin = (id: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextJoined = !g.joined;
        return {
          ...g,
          joined: nextJoined,
          membersCount: Math.max(1, g.membersCount + (nextJoined ? 1 : -1)),
        };
      })
    );
  };

  return (
    <CommonUpgrade
      currentUser={currentUser}
      showFeed={false}
      pageTitle="Community Groups"
      pageSubtitle="Create member groups or join active circles across the network."
      watermarkKey="image2"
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
          onSubmit={handleCreateGroup}
          className="mz-glass-card"
          style={{ padding: 16, borderRadius: 16, display: "grid", gap: 10 }}
        >
          <strong style={{ fontSize: 14, color: "#007749" }}>Create a New Group</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Group name (e.g., Soshanguve Tech Meetup)"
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
              <option value="Member Group">Member Group</option>
              <option value="Neighborhood">Neighborhood</option>
              <option value="Study & Skills">Study & Skills</option>
              <option value="Arts & Culture">Arts & Culture</option>
            </select>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this group about?"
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
              Create Group
            </button>
          </div>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 12 }}>
          {groups.map((grp) => (
            <article
              key={grp.id}
              className="mz-glass-card"
              style={{ padding: 14, borderRadius: 16, display: "grid", gap: 8, alignContent: "space-between" }}
            >
              <div style={{ display: "grid", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#007749" }}>{grp.category}</span>
                  <span style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.65)" }}>
                    {grp.membersCount} members
                  </span>
                </div>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#0b0f14" }}>{grp.name}</h2>
                <p style={{ margin: 0, fontSize: 12, lineHeight: 1.45, color: "rgba(11, 15, 20, 0.78)" }}>
                  {grp.description}
                </p>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 6 }}>
                <span style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.6)" }}>By @{grp.creator}</span>
                <button
                  type="button"
                  className={grp.joined ? "mz-follow followed" : "mz-follow"}
                  onClick={() => toggleJoin(grp.id)}
                >
                  {grp.joined ? "Joined" : "Join Group"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </CommonUpgrade>
  );
}
