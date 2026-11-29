"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CommonUpgrade, type MzansiUser } from "../../components/CommonUpgrade";
import { friendsApi, users } from "../../lib/api";

interface FriendItem {
  id: string;
  userId: string;
  name: string;
  email?: string;
  handle?: string;
  status?: string;
  avatarUrl?: string;
}

function buildProfileHref(userId: string, name: string) {
  return `/profile?userId=${encodeURIComponent(userId)}&name=${encodeURIComponent(name)}`;
}

function buildMessageHref(userId: string, name: string) {
  return `/messages?userId=${encodeURIComponent(userId)}&name=${encodeURIComponent(name)}`;
}

function normalizeFriendEntry(item: Record<string, unknown>, idx: number): FriendItem {
  const person =
    (item.friend && typeof item.friend === "object" ? item.friend : null) ||
    (item.addressee && typeof item.addressee === "object" ? item.addressee : null) ||
    (item.requester && typeof item.requester === "object" ? item.requester : null) ||
    (item.user && typeof item.user === "object" ? item.user : null) ||
    item;
  const personObj = person as Record<string, unknown>;

  const fullName =
    personObj.displayName ||
    personObj.name ||
    personObj.fullName ||
    [personObj.firstName, personObj.lastName].filter(Boolean).join(" ") ||
    personObj.username ||
    (typeof personObj.email === "string" ? personObj.email.split("@")[0] : undefined) ||
    `Member ${idx + 1}`;

  const userId = String(
    personObj.id || personObj.userId || item.friendId || item.addresseeId || item.requesterId || item.id || idx + 1
  );

  const rawAvatar = personObj.avatarUrl || personObj.avatar || item.avatarUrl || item.avatar;

  return {
    id: String(item.id || userId),
    userId,
    name: String(fullName),
    email: personObj.email ? String(personObj.email) : undefined,
    handle: personObj.username ? `@${String(personObj.username).replace(/^@/, "")}` : undefined,
    status: item.status ? String(item.status) : undefined,
    avatarUrl: typeof rawAvatar === "string" && rawAvatar.trim() ? rawAvatar.trim() : undefined,
  };
}

function MemberAvatarBadge({
  href,
  name,
  avatarUrl,
}: {
  href: string;
  name: string;
  avatarUrl?: string;
}) {
  return (
    <Link href={href} style={{ textDecoration: "none", flexShrink: 0 }}>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name}
          style={{
            width: 40,
            height: 40,
            borderRadius: "9999px",
            objectFit: "cover",
            border: "2px solid #007749",
            display: "block",
          }}
        />
      ) : (
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "9999px",
            background: "#007749",
            color: "#fff",
            fontSize: 13,
            fontWeight: 800,
            display: "grid",
            placeItems: "center",
          }}
        >
          {name.slice(0, 2).toUpperCase()}
        </div>
      )}
    </Link>
  );
}

export default function FriendsPage() {
  const [user, setUser] = useState<MzansiUser>({
    id: "me",
    name: "ndtki9rm",
    handle: "@ndtki9rm",
    initials: "ND",
    avatarColor: "green",
  });
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<FriendItem[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<FriendItem[]>([]);
  const [members, setMembers] = useState<FriendItem[]>([]);
  const [followedIds, setFollowedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"all" | "friends" | "requests">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    users
      .me()
      .then((me: unknown) => {
        if (!me || typeof me !== "object") return;
        const obj = me as Record<string, unknown>;
        const displayName = String(
          obj.displayName ||
            obj.name ||
            obj.fullName ||
            [obj.firstName, obj.lastName].filter(Boolean).join(" ") ||
            obj.email ||
            "ndtki9rm"
        );
        const rawAvatar = obj.avatarUrl || obj.avatar;
        setUser({
          id: String(obj.id || "me"),
          name: displayName,
          handle: `@${displayName.replace(/^@/, "").toLowerCase().replace(/\s+/g, "")}`,
          initials: displayName.slice(0, 2).toUpperCase(),
          avatarColor: "green",
          avatar: typeof rawAvatar === "string" ? rawAvatar : undefined,
          avatarUrl: typeof rawAvatar === "string" ? rawAvatar : undefined,
        });
      })
      .catch(() => {});
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [friendsRes, incomingRes, outgoingRes, directoryRes] = await Promise.all([
        ((friendsApi as any).list
          ? (friendsApi as any).list()
          : friendsApi.overview().then((r: any) => r?.friends || r?.list || [])
        ).catch(() => []),
        ((friendsApi as any).incoming
          ? (friendsApi as any).incoming()
          : friendsApi.overview().then((r: any) => r?.incoming || [])
        ).catch(() => []),
        ((friendsApi as any).outgoing
          ? (friendsApi as any).outgoing()
          : friendsApi.overview().then((r: any) => r?.outgoing || [])
        ).catch(() => []),
        (users as any).directory ? (users as any).directory().catch(() => []) : Promise.resolve([]),
      ]);

      const extractList = (res: any) =>
        Array.isArray(res) ? res : res?.items || res?.data || res?.members || res?.friends || [];

      setFriends(extractList(friendsRes).map(normalizeFriendEntry));
      setIncomingRequests(extractList(incomingRes).map(normalizeFriendEntry));
      setOutgoingRequests(extractList(outgoingRes).map(normalizeFriendEntry));
      setMembers(extractList(directoryRes).map(normalizeFriendEntry));
    } catch {
      setFeedback("Unable to load community connections right now.");
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const friendUserIds = useMemo(() => new Set(friends.map((f) => f.userId)), [friends]);
  const outgoingUserIds = useMemo(() => new Set(outgoingRequests.map((f) => f.userId)), [outgoingRequests]);

  const handleAddFriend = async (targetUserId: string, targetName: string) => {
    setBusyId(targetUserId);
    setFeedback("");
    try {
      await friendsApi.sendRequest(targetUserId);
      setFeedback(`Friend request sent to ${targetName}.`);
      await loadData();
    } catch {
      setFeedback(`Could not send friend request to ${targetName}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleRespondRequest = async (requestId: string, action: "accept" | "decline") => {
    setBusyId(requestId);
    setFeedback("");
    try {
      if (action === "accept") {
        await friendsApi.accept(requestId);
        setFeedback("Friend request accepted.");
      } else {
        await friendsApi.decline(requestId);
        setFeedback("Friend request declined.");
      }
      await loadData();
    } catch {
      setFeedback("Unable to update friend request.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFollow = async (targetUserId: string, targetName: string) => {
    const next = new Set(followedIds);
    const willFollow = !next.has(targetUserId);
    if (willFollow) next.add(targetUserId);
    else next.delete(targetUserId);
    setFollowedIds(next);
    setFeedback(willFollow ? `Following ${targetName}.` : `Unfollowed ${targetName}.`);
  };

  const matchesSearch = (item: FriendItem) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      (item.handle || "").toLowerCase().includes(q) ||
      (item.email || "").toLowerCase().includes(q)
    );
  };

  const visibleMembers = members.filter(matchesSearch);
  const visibleFriends = friends.filter(matchesSearch);
  const visibleIncoming = incomingRequests.filter(matchesSearch);

  return (
    <CommonUpgrade
      currentUser={user}
      showFeed={false}
      pageTitle="Friends & Community Directory"
      pageSubtitle="Discover members, manage requests, and jump straight into direct chats."
      watermarkKey="image3"
    >
      <div style={{ display: "grid", gap: 14 }}>
        {feedback && (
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
            {feedback}
          </div>
        )}

        <section
          className="mz-glass-card"
          style={{
            padding: 14,
            borderRadius: 16,
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className={activeTab === "all" ? "mz-follow followed" : "mz-follow"}
              onClick={() => setActiveTab("all")}
            >
              Directory ({members.length})
            </button>
            <button
              type="button"
              className={activeTab === "friends" ? "mz-follow followed" : "mz-follow"}
              onClick={() => setActiveTab("friends")}
            >
              Friends ({friends.length})
            </button>
            <button
              type="button"
              className={activeTab === "requests" ? "mz-follow followed" : "mz-follow"}
              onClick={() => setActiveTab("requests")}
            >
              Requests ({incomingRequests.length})
            </button>
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name or @handle..."
            style={{
              minWidth: 220,
              flex: "1 1 220px",
              maxWidth: 340,
              padding: "8px 12px",
              borderRadius: 10,
              border: "1px solid rgba(0, 119, 73, 0.28)",
              background: "rgba(255, 255, 255, 0.92)",
              fontSize: 13,
            }}
          />
        </section>

        {activeTab === "requests" && (
          <section className="mz-glass-card" style={{ padding: 14, borderRadius: 16, display: "grid", gap: 10 }}>
            <strong style={{ fontSize: 14, color: "#007749" }}>Incoming Friend Requests</strong>
            {visibleIncoming.length === 0 ? (
              <div style={{ fontSize: 12, color: "rgba(11, 15, 20, 0.65)" }}>
                No pending incoming requests right now.
              </div>
            ) : (
              visibleIncoming.map((req) => (
                <div
                  key={req.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "rgba(255, 255, 255, 0.8)",
                    border: "1px solid rgba(0, 0, 0, 0.08)",
                  }}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <MemberAvatarBadge
                      href={buildProfileHref(req.userId, req.name)}
                      name={req.name}
                      avatarUrl={req.avatarUrl}
                    />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{req.name}</div>
                      <div style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.65)" }}>
                        {req.handle || req.email || "Community member"}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="mz-follow followed"
                      disabled={busyId === req.id}
                      onClick={() => void handleRespondRequest(req.id, "accept")}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="mz-follow"
                      disabled={busyId === req.id}
                      onClick={() => void handleRespondRequest(req.id, "decline")}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === "friends" && (
          <section className="mz-glass-card" style={{ padding: 14, borderRadius: 16, display: "grid", gap: 10 }}>
            <strong style={{ fontSize: 14, color: "#007749" }}>Your Friends</strong>
            {visibleFriends.length === 0 ? (
              <div style={{ fontSize: 12, color: "rgba(11, 15, 20, 0.65)" }}>
                No friends in your list yet. Switch to Directory to connect with members.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: 10,
                }}
              >
                {visibleFriends.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      padding: 12,
                      borderRadius: 14,
                      background: "rgba(255, 255, 255, 0.85)",
                      border: "1px solid rgba(0, 119, 73, 0.18)",
                      display: "grid",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <MemberAvatarBadge
                        href={buildProfileHref(f.userId, f.name)}
                        name={f.name}
                        avatarUrl={f.avatarUrl}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{f.name}</div>
                        <div style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.65)" }}>
                          {f.handle || f.email || "Connected member"}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Link
                        href={buildMessageHref(f.userId, f.name)}
                        className="mz-follow"
                        style={{ fontSize: 12, textDecoration: "none" }}
                      >
                        Message
                      </Link>
                      <Link
                        href={buildProfileHref(f.userId, f.name)}
                        className="mz-follow"
                        style={{ fontSize: 12, textDecoration: "none" }}
                      >
                        Profile
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "all" && (
          <section className="mz-glass-card" style={{ padding: 14, borderRadius: 16, display: "grid", gap: 10 }}>
            <strong style={{ fontSize: 14, color: "#007749" }}>Community Members</strong>
            {visibleMembers.length === 0 ? (
              <div style={{ fontSize: 12, color: "rgba(11, 15, 20, 0.65)" }}>
                No registered members returned from the directory yet.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: 10,
                }}
              >
                {visibleMembers.map((m) => {
                  const isFriend = friendUserIds.has(m.userId);
                  const isPending = outgoingUserIds.has(m.userId);
                  const isSelf = m.userId === user.id;

                  return (
                    <div
                      key={m.id}
                      style={{
                        padding: 12,
                        borderRadius: 14,
                        background: "rgba(255, 255, 255, 0.85)",
                        border: "1px solid rgba(0, 119, 73, 0.18)",
                        display: "grid",
                        gap: 10,
                      }}
                    >
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <MemberAvatarBadge
                          href={buildProfileHref(m.userId, m.name)}
                          name={m.name}
                          avatarUrl={m.avatarUrl}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{m.name}</div>
                          <div style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.65)" }}>
                            {m.handle || m.email || "Registered member"}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              className={isFriend || isPending ? "mz-follow followed" : "mz-follow"}
                              disabled={isFriend || isPending || busyId === m.userId}
                              onClick={() => void handleAddFriend(m.userId, m.name)}
                            >
                              {isFriend ? "Friends" : isPending ? "Requested" : "Add Friend"}
                            </button>
                            <button
                              type="button"
                              className={followedIds.has(m.userId) ? "mz-follow followed" : "mz-follow"}
                              onClick={() => void handleToggleFollow(m.userId, m.name)}
                            >
                              {followedIds.has(m.userId) ? "Following" : "Follow"}
                            </button>
                          </>
                        )}
                        <Link
                          href={buildMessageHref(m.userId, m.name)}
                          className="mz-follow"
                          style={{ fontSize: 12, textDecoration: "none" }}
                        >
                          Message
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </CommonUpgrade>
  );
}
