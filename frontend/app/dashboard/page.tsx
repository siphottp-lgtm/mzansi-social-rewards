"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CommonUpgrade,
  type MzansiPost,
  type MzansiSpace,
  type MzansiUser,
  type SuggestedMember,
} from "../../components/CommonUpgrade";
import { claimKasicTaskReward } from "../../lib/celoRewards";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

const FEED_STORAGE_KEY = "mzansi_feed_posts_v1";
const FOLLOWING_STORAGE_KEY = "mzansi_following_ids_v1";

function readFollowingIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(FOLLOWING_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
}

function writeFollowingIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FOLLOWING_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {}
}

const DEFAULT_COMMUNITY_POSTS: ApiPost[] = [
{
id: "seed-1",
content: "Welcome to Soshanguve & Mzansi Community Feed! Share updates, local spaces, and ideas together.",
space: "general",
createdAt: "Just now",
likesCount: 6,
likedByMe: false,
savedByMe: false,
author: { id: "member-jacinta", name: "Jacinta Community", handle: "@jacinta" },
comments: [],
},
{
id: "seed-2",
content: "Testing our live podcast room and community rewards on Freedom Chatter. Drop a note if you are tuning in!",
space: "podcast",
createdAt: "15m ago",
likesCount: 4,
likedByMe: false,
savedByMe: false,
author: { id: "member-ndtki9rm", name: "ndtki9rm", handle: "@ndtki9rm" },
comments: [],
},
];

function loadPersistedFeedPosts(): ApiPost[] {
if (typeof window === "undefined") return DEFAULT_COMMUNITY_POSTS;
try {
const raw = window.localStorage.getItem(FEED_STORAGE_KEY);
if (!raw) return DEFAULT_COMMUNITY_POSTS;
const parsed = JSON.parse(raw);
if (Array.isArray(parsed) && parsed.length > 0) return parsed;
} catch {}
return DEFAULT_COMMUNITY_POSTS;
}

function savePersistedFeedPosts(items: ApiPost[]): void {
if (typeof window === "undefined") return;
try {
window.localStorage.setItem(FEED_STORAGE_KEY, JSON.stringify(items));
} catch {}
}


const FEED_CACHE_KEY = "mzansi_feed_posts_v1";
const SEED_COMMUNITY_POSTS = [
  {
    id: "seed-jacinta-1",
    name: "Jacinta Community",
    author: "Jacinta Community",
    initials: "JC",
    time: "25m ago",
    space: "Community",
    following: true,
    text: "Soshanguve & Mzansi voices together — share local updates, youth projects, and ideas in the feed.",
    body: "Soshanguve & Mzansi voices together — share local updates, youth projects, and ideas in the feed.",
    likes: 5,
    liked: false,
    likedByMe: false,
    saved: false,
    savedByMe: false,
    comments: [],
    replies: [],
  },
  {
    id: "seed-kasic-2",
    name: "KASI Builders",
    author: "KASI Builders",
    initials: "KB",
    time: "1h ago",
    space: "Celo Rewards",
    following: false,
    text: "Community rewards and live podcast rooms are live. Drop a reply or check out /podcast to join the room.",
    body: "Community rewards and live podcast rooms are live. Drop a reply or check out /podcast to join the room.",
    likes: 8,
    liked: false,
    likedByMe: false,
    saved: false,
    savedByMe: false,
    comments: [],
    replies: [],
  },
];

function readFeedCache() {
  if (typeof window === "undefined") return SEED_COMMUNITY_POSTS;
  const keys = [FEED_CACHE_KEY, "mzansi_posts", "mzansi_dashboard_posts"];
  for (const k of keys) {
    try {
      const raw = window.localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
  }
  return SEED_COMMUNITY_POSTS;
}

function writeFeedCache(items: any[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(items));
  } catch {}
}


interface ApiUser {
  id: string | number;
  name?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  handle?: string;
  role?: string;
}

interface ApiComment {
  id?: string | number;
  content?: string;
  text?: string;
  author?: ApiUser | string;
  user?: ApiUser;
}

interface ApiPost {
  id: string | number;
  content?: string;
  text?: string;
  body?: string;
  imageUrl?: string;
  image?: string;
  createdAt?: string;
  space?: string;
  likesCount?: number;
  likes?: number;
  likedByMe?: boolean;
  liked?: boolean;
  savedByMe?: boolean;
  saved?: boolean;
  followingAuthor?: boolean;
  author?: ApiUser | string;
  user?: ApiUser;
  comments?: ApiComment[] | number;
}

interface ApiGroupOrPage {
  id: string | number;
  name?: string;
  title?: string;
  kind?: "group" | "page";
}

function formatName(u?: ApiUser | string): string {
  if (!u) return "Mzansi Member";
  if (typeof u === "string") return u.trim() || "Mzansi Member";
  if (u.fullName && u.fullName.trim()) return u.fullName.trim();
  if (u.name && u.name.trim()) return u.name.trim();
  const full = `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim();
  if (full) return full;
  if (u.email) return u.email.split("@")[0];
  return "Mzansi Member";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MZ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}


function normalizeFeedPost(raw: any, idx = 0): any | null {
  if (!raw || typeof raw !== "object") return null;
  const textVal = String(raw.text ?? raw.body ?? raw.content ?? "").trim();
  if (!textVal && !raw.image && !raw.imageUrl) return null;
  const authorLabel =
    typeof raw.author === "string"
      ? raw.author.trim() || "Mzansi Member"
      : formatName(raw.author ?? raw.user) || raw.name || "Mzansi Member";
  return {
    ...raw,
    id: String(raw.id ?? `post-${idx + 1}`),
    name: authorLabel,
    author: authorLabel,
    initials: raw.initials || getInitials(authorLabel),
    time: raw.time || (raw.createdAt ? new Date(raw.createdAt).toLocaleDateString("en-ZA") : "Just now"),
    space: String(raw.space || "Community"),
    text: textVal || "Shared a post",
    body: textVal || "Shared a post",
    content: textVal || "Shared a post",
    likes: Number(raw.likes ?? raw.likesCount ?? 0),
    liked: Boolean(raw.liked ?? raw.likedByMe),
    saved: Boolean(raw.saved ?? raw.savedByMe),
    comments: Array.isArray(raw.comments)
      ? raw.comments
      : Array.isArray(raw.replies)
        ? raw.replies
        : [],
    replies: Array.isArray(raw.replies)
      ? raw.replies
      : Array.isArray(raw.comments)
        ? raw.comments
        : [],
  };
}

export default function DashboardPage() {
  const handleLogout = () => { try { localStorage.removeItem("token"); localStorage.removeItem("authToken"); localStorage.removeItem("mzansi_token"); localStorage.removeItem("mzansi_user"); } catch {} window.location.href = "/login"; };
  const [currentUser, setCurrentUser] = useState<MzansiUser>({
    id: "me",
    name: "Mzansi Member",
    handle: "@mzansi",
    initials: "MZ",
    avatarColor: "green",
    unreadMessages: 0,
  });
  const [posts, setPosts] = useState<any[]>(() => {
    if (typeof window === "undefined") {
      return SEED_COMMUNITY_POSTS.map((p, i) => normalizeFeedPost(p, i)).filter(Boolean);
    }
    try {
      const raw = window.localStorage.getItem(FEED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const saved = Array.isArray(parsed) ? parsed : [];
      const byId = new Map<string, any>();
      for (const item of [...saved, ...SEED_COMMUNITY_POSTS]) {
        const norm = normalizeFeedPost(item, byId.size);
        if (norm && !byId.has(norm.id)) {
          byId.set(norm.id, norm);
        }
      }
      const list = Array.from(byId.values());
      return list.length > 0 ? list : SEED_COMMUNITY_POSTS;
    } catch {
      return SEED_COMMUNITY_POSTS;
    }
  });
  const hasHydratedFeed = React.useRef(false);
  const [spaces, setSpaces] = useState<MzansiSpace[]>([]);
  const [suggestedMembers, setSuggestedMembers] = useState<SuggestedMember[]>([]);
  const [statusBanner, setStatusBanner] = useState<string>("");

  const getHeaders = (): HeadersInit => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const mapPost = (p: ApiPost, idx: number): MzansiPost => {
    const author = p.author ?? p.user;
    const name = formatName(author);
    const colors: Array<"" | "green" | "pink" | "blue"> = ["green", "pink", "blue", ""];
    const replies = Array.isArray(p.comments)
      ? p.comments.map((c) => ({
          author: formatName(c.author ?? c.user),
          text: String(c.content ?? c.text ?? ""),
        }))
      : [];

    return {
      id: p.id ?? idx + 1,
      name,
      author: name,
      initials: getInitials(name),
      color: colors[idx % colors.length],
      time: p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-ZA") : "Recently",
      space: String(p.space || "Community"),
      following: Boolean(p.followingAuthor),
      text: String(p.content ?? p.text ?? p.body ?? ""),
      likes: Number(p.likesCount ?? p.likes ?? 0),
      liked: Boolean(p.likedByMe ?? p.liked),
      saved: Boolean(p.savedByMe ?? p.saved),
      comments: replies.length,
      replies,
      image: p.imageUrl || p.image || undefined,
    };
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(FEED_STORAGE_KEY, JSON.stringify(posts));
    } catch {}
  }, [posts]);

  useEffect(() => {
    if (!API_URL) return;
    const headers = getHeaders();

    fetch(`${API_URL}/users/me`, { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((me: ApiUser | null) => {
        if (!me) return;
        const name = formatName(me);
        setCurrentUser((prev: any) => ({
          ...prev,
          id: String(me.id ?? "me"),
          name,
          handle: me.handle
            ? `@${me.handle.replace(/^@/, "")}`
            : `@${name.toLowerCase().replace(/[^a-z0-9]/g, "") || "member"}`,
          initials: getInitials(name),
        }));
      })
      .catch(() => {});

    fetch(`${API_URL}/posts`, { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((data: ApiPost[] | { items?: ApiPost[]; data?: ApiPost[] }) => {
        const list = Array.isArray(data) ? data : data.items ?? data.data ?? [];
        setPosts((prev: any[]) => {
          const mapped = list.map((item, idx) => normalizeFeedPost(mapPost(item, idx), idx)).filter(Boolean);
          const byId = new Map<string, any>();
          for (const p of [...prev, ...mapped, ...SEED_COMMUNITY_POSTS]) {
            const norm = normalizeFeedPost(p, byId.size);
            if (norm && !byId.has(norm.id)) {
              byId.set(norm.id, norm);
            }
          }
          const next = Array.from(byId.values());
          try {
            window.localStorage.setItem(FEED_STORAGE_KEY, JSON.stringify(next));
          } catch {}
          return next;
        });
      })
      .catch(() => {});

    fetch(`${API_URL}/users/directory`, { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((data: ApiUser[] | { items?: ApiUser[]; data?: ApiUser[] }) => {
        const list = Array.isArray(data) ? data : data.items ?? data.data ?? [];
        const colors: Array<"" | "green" | "pink" | "blue"> = ["green", "pink", "blue", ""];
        const savedFollowing = readFollowingIds();
        setSuggestedMembers(
          list.slice(0, 6).map((u, idx) => {
            const name = formatName(u);
            const memberId = String(u.id ?? idx + 1);
            return {
              id: memberId,
              name,
              role: u.role || "Community member",
              initials: getInitials(name),
              color: colors[idx % colors.length],
              following: savedFollowing.has(memberId),
            };
          })
        );
      })
      .catch(() => {});

    Promise.all([
      fetch(`${API_URL}/groups`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch(`${API_URL}/pages`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ]).then(([groupsRes, pagesRes]) => {
      const groups = Array.isArray(groupsRes) ? groupsRes : groupsRes?.items ?? groupsRes?.data ?? [];
      const pages = Array.isArray(pagesRes) ? pagesRes : pagesRes?.items ?? pagesRes?.data ?? [];
      const combined: MzansiSpace[] = [
        ...groups.map((g: ApiGroupOrPage, i: number) => ({
          id: `group-${g.id ?? i}`,
          name: String(g.name || g.title || `Group ${i + 1}`),
          icon: "👥",
          badgeBg: "var(--green-lt)",
        })),
        ...pages.map((p: ApiGroupOrPage, i: number) => ({
          id: `page-${p.id ?? i}`,
          name: String(p.name || p.title || `Page ${i + 1}`),
          icon: "📄",
          badgeBg: "var(--orange-lt)",
        })),
      ];
      let localSpaces: MzansiSpace[] = [];
      try {
        const rawG = JSON.parse(window.localStorage.getItem("mzansi_groups_v1") || "[]");
        const rawP = JSON.parse(window.localStorage.getItem("mzansi_business_pages_v1") || "[]");
        if (Array.isArray(rawG)) {
          localSpaces.push(...rawG.map((g: any, idx: number) => {
            const spLabel = String(g.name || g.title || "Group");
            return {
              id: `local-group-${g.id ?? idx}`,
              label: spLabel,
              icon: "👥",
              badgeBg: "var(--green-lt)",
            };
          }));
        }
        if (Array.isArray(rawP)) {
          localSpaces.push(...rawP.map((p: any, idx: number) => {
            const spLabel = String(p.title || p.name || "Page");
            return {
              id: `local-page-${p.id ?? idx}`,
              label: spLabel,
              icon: "📄",
              badgeBg: "var(--orange-lt)",
            };
          }));
        }
      } catch {}
      const spaceMap = new Map<string, MzansiSpace>();
      for (const s of [...combined, ...localSpaces]) {
        const key = String(s.label ?? "");
        if (key && !spaceMap.has(key)) spaceMap.set(key, s);
      }
      setSpaces(Array.from(spaceMap.values()));
    });
  }, []);

  const handleCreatePost = async (payload: {
    title?: string;
    body?: string;
    text?: string;
    space?: string;
    image?: string;
    imageUrl?: string;
    editId?: string | null;
  }) => {
    const cleanText = String(payload.text ?? payload.body ?? payload.title ?? "").trim();
    const cleanSpace = String(payload.space ?? "Community");
    const cleanImage = payload.image ?? payload.imageUrl;
    if (!cleanText) return;
    if (payload.editId) {
      setPosts((prev: any[]) => {
        const next = prev.map((p: any) =>
          String(p.id) === String(payload.editId)
            ? { ...p, text: cleanText, body: cleanText, content: cleanText }
            : p
        );
        writeFeedCache(next);
        return next;
      });
      return;
    }

    const fallbackAuthor =
      (currentUser as { fullName?: string; name?: string }).fullName ||
      currentUser.name ||
      "Mzansi Member";

    if (API_URL) {
      try {
        const res = await fetch(`${API_URL}/posts`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            content: cleanText,
            text: cleanText,
            space: cleanSpace,
            imageUrl: cleanImage,
          }),
        });
        if (res.ok) {
          const created: ApiPost = await res.json();
          const authorLabel =
            typeof created?.author === "string"
              ? created.author
              : created?.author?.name ||
                created?.author?.fullName ||
                fallbackAuthor;

          setPosts((prev: any) => [
            mapPost(
              {
                ...created,
                author: authorLabel,
                text: created?.text ?? created?.body ?? created?.content ?? cleanText,
                image: created?.image ?? created?.imageUrl ?? cleanImage,
              },
              0
            ),
            ...prev,
          ]);
          return;
        }
      } catch {
        // Fall back to optimistic entry below
      }
    }

    setPosts((prev: any) => {
      const next = [
      {
        id: String(Date.now()),
        name: fallbackAuthor,
        author: fallbackAuthor,
        initials: currentUser.initials || getInitials(fallbackAuthor),
        color: currentUser.avatarColor,
        time: "Just now",
        space: cleanSpace,
        following: true,
        text: cleanText,
        body: cleanText,
        likes: 0,
        liked: false,
        saved: false,
        comments: [],
        replies: [],
        image: cleanImage,
      },
      ...prev,
      ];
      writeFeedCache(next);
      return next;
    });
  };

  const handleToggleLike = async (postId: string | number) => {
    setPosts((prev: any) =>
      prev.map((p: any) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.liked;
        return { ...p, liked: nextLiked, likes: Math.max(0, (p.likes ?? 0) + (nextLiked ? 1 : -1)) };
      })
    );
    if (API_URL) {
      await fetch(`${API_URL}/posts/${postId}/like`, { method: "POST", headers: getHeaders() }).catch(() => {});
    }
  };

  const handleToggleSave = async (postId: string | number) => {
    setPosts((prev: any) => prev.map((p: any) => (p.id === postId ? { ...p, saved: !p.saved } : p)));
    if (API_URL) {
      await fetch(`${API_URL}/posts/${postId}/save`, { method: "POST", headers: getHeaders() }).catch(() => {});
    }
  };

  const handleAddComment = async (postId: string | number, text: string) => {
    const cleanReply = String(text || "").trim();
    if (!cleanReply) return;
    const replyEntry = {
      id: `c-${Date.now()}`,
      author: currentUser.name || "Member",
      text: cleanReply,
      time: "Just now",
    };
    setPosts((prev: any) => {
      const next = prev.map((p: any) => {
        if (String(p.id) !== String(postId)) return p;
        const existingList = Array.isArray(p.comments)
          ? p.comments
          : Array.isArray(p.replies)
            ? p.replies
            : [];
        const updatedList = [...existingList, replyEntry];
        return {
          ...p,
          comments: updatedList,
          replies: updatedList,
        };
      });
      writeFeedCache(next);
      return next;
    });
    if (API_URL) {
      await fetch(`${API_URL}/posts/${postId}/comments`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ content: text }),
      }).catch(() => {});
    }
  };

  const handleDeletePost = async (postId: string | number) => {
    setPosts((prev: any[]) => prev.filter((p: any) => p.id !== postId));
    if (API_URL) {
      await fetch(`${API_URL}/posts/${postId}`, { method: "DELETE", headers: getHeaders() }).catch(() => {});
    }
  };

  const handleToggleFollow = async (memberId: string) => {
    const key = String(memberId);
    const nextIds = readFollowingIds();
    if (nextIds.has(key)) nextIds.delete(key);
    else nextIds.add(key);
    writeFollowingIds(nextIds);
    setSuggestedMembers((prev: any) =>
      prev.map((m: any) => (String(m.id) === key ? { ...m, following: nextIds.has(key) } : m))
    );
    if (API_URL) {
      await fetch(`${API_URL}/friends/request/${memberId}`, { method: "POST", headers: getHeaders() }).catch(() => {});
    }
  };

  const handleClaimReward = async () => {
    try {
      const txHash = await claimKasicTaskReward("daily-community-reward");
      setStatusBanner(`KASI Coin reward claimed on Celo! Tx: ${txHash}`);
    } catch (err: unknown) {
      setStatusBanner(err instanceof Error ? err.message : "Connect Celo wallet to claim KASI Coin.");
    }
  };

  return (
    <CommonUpgrade
      currentUser={currentUser}
      posts={posts}
      spaces={spaces}
      suggestedMembers={suggestedMembers}
      showFeed={true}
      watermarkKey="image1"
      onCreatePost={handleCreatePost}
      onToggleLike={handleToggleLike}
      onToggleSave={handleToggleSave}
      onAddComment={handleAddComment}
      onToggleFollow={handleToggleFollow}
      onDeletePost={handleDeletePost}
      onClaimReward={handleClaimReward}
    >
      <div
        className="mz-glass-card"
        style={{
          padding: 12,
          borderRadius: 12,
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: "#007749" }}>Quick Links:</span>
        <Link href="/" className="mz-follow" style={{ fontSize: 12 }}>
          Mzansi Home
        </Link>
        <Link href="/friends" className="mz-follow" style={{ fontSize: 12 }}>
          Friends &amp; Follows
        </Link>
        <Link href="/podcast">Podcast</Link>
            <Link href="/messages" className="mz-follow" style={{ fontSize: 12 }}>
          Messages
        </Link>
        <Link href="/profile" className="mz-follow" style={{ fontSize: 12 }}>
          Profile
        </Link>
        <Link href="/login" className="mz-follow" style={{ fontSize: 12 }}>
          Login
        </Link>
        <Link href="/register" className="mz-follow" style={{ fontSize: 12 }}>
          Register
        </Link>
      </div>

      {statusBanner && (
        <div className="mz-post" role="status" style={{ color: "var(--green)", fontWeight: 600 }}>
          {statusBanner}
        </div>
      )}
    </CommonUpgrade>
  );
}