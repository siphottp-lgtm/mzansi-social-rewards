"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export interface MzansiUser {
  id?: string | number;
  name?: string;
  username?: string;
  handle?: string;
  role?: string;
  avatar?: string;
  avatarColor?: string;
  initials?: string;
  bio?: string;
  location?: string;
  verified?: boolean;
  [key: string]: any;
}

export interface MzansiSpace {
  id: string;
  label: string;
  badge?: string;
  description?: string;
}

export interface MzansiComment {
  id: string | number;
  author?: string;
  authorName?: string;
  authorId?: string | number;
  avatar?: string;
  text?: string;
  body?: string;
  content?: string;
  createdAt?: string;
}

export interface MzansiPost {
  id: string | number;
  name?: string;
  author?: string;
  authorName?: string;
  authorId?: string | number;
  avatar?: string;
  handle?: string;
  role?: string;
  space?: string;
  text?: string;
  body?: string;
  content?: string;
  image?: string;
  likes?: number;
  likedByMe?: boolean;
  savedByMe?: boolean;
  comments?: MzansiComment[] | number;
  createdAt?: string;
  [key: string]: any;
}

export interface SuggestedMember {
  id: string | number;
  name: string;
  role?: string;
  avatar?: string;
  following?: boolean;
}

export interface CommonUpgradeProps {
  pageTitle?: string;
  pageSubtitle?: string;
  watermarkImage?: string;
  watermarkKey?: string;
  currentUser?: MzansiUser | null;
  currentUserName?: string;
  currentUserAvatar?: string;
  currentUserId?: string | number;
  isAuthenticated?: boolean;
  onLoginClick?: () => void;
  onLogoutClick?: () => void;
  spaces?: MzansiSpace[];
  selectedSpace?: string;
  onSelectSpace?: (spaceId: string) => void;
  posts?: MzansiPost[];
  showFeed?: boolean;
  onCreatePost?: (payload: { text: string; space?: string; editId?: string | null }) => Promise<void> | void;
  onToggleLike?: (postId: string | number) => Promise<void> | void;
  onToggleSave?: (postId: string | number) => Promise<void> | void;
  onDeletePost?: (postId: string | number) => Promise<void> | void;
  onAddComment?: (postId: string | number, text: string) => Promise<void> | void;
  onSharePost?: (post: MzansiPost) => Promise<void> | void;
  onBlockAuthor?: (post: MzansiPost) => Promise<void> | void;
  suggestedMembers?: SuggestedMember[];
  onToggleFollow?: (memberId: any) => Promise<void> | void;
  onConnectWallet?: () => Promise<void> | void;
  onClaimReward?: () => Promise<void> | void;
  onSendTip?: () => Promise<void> | void;
  walletAddress?: string;
  claimStatus?: string;
  children?: React.ReactNode;
}

export function resolveWatermarkSrc(w?: string): string {
  if (!w) return "/images/jacinta.jpg";
  if (w.startsWith("http") || w.startsWith("/")) return w;
  return "/images/" + w.replace(/^(\.\/)?(public\/)?images\//, "");
}

export function resolveAvatarSrc(a?: string, n?: string): string {
  if (a && (a.startsWith("http") || a.startsWith("/") || a.startsWith("data:"))) return a;
  const k = (n || "").toLowerCase();
  if (k.includes("zuma")) return "/images/adv-zuma.jpg";
  if (k.includes("child") || k.includes("youth")) return "/images/child.jpg";
  return "/images/jacinta.jpg";
}

export function MzansiBrandMark({
  title = "Freedom Chatter",
  subtitle = "Together We Can Do It",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span
        style={{
          width: 32,
          height: 32,
          borderRadius: "9999px",
          background: "#007749",
          color: "#fff",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 800,
          fontSize: 13,
        }}
      >
        FC
      </span>
      <div>
        <div style={{ fontWeight: 800, fontSize: 14, color: "#0b0f14" }}>{title}</div>
        <div style={{ fontSize: 11, color: "#007749", fontWeight: 600 }}>{subtitle}</div>
      </div>
    </div>
  );
}

export function WatermarkBackdrop({
  image,
  imageKey,
  children,
}: {
  image?: string;
  imageKey?: string;
  children?: React.ReactNode;
}) {
  const mappedKey =
    imageKey === "image1"
      ? "/images/jacinta.jpg"
      : imageKey === "image2"
      ? "/images/child.jpg"
      : imageKey === "image3"
      ? "/images/adv-zuma.jpg"
      : imageKey;
  const bg = resolveWatermarkSrc(image || mappedKey);
  return (
    <div
      className="mz-watermark-wrap"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
        backgroundColor: "#eef5f0",
        pointerEvents: children ? "auto" : "none",
      }}
    >
      <img
        src={bg}
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center top",
          opacity: 0.48,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.65) 100%)",
          pointerEvents: children ? "auto" : "none",
        }}
      >
        {children}
      </div>
    </div>
  );
}
export function SwipeUpTaskbar({
  spaces = [],
  selectedSpace,
  onSelectSpace,
  onConnectWallet,
  onClaimReward,
  onSendTip,
  walletAddress,
  claimStatus,
}: {
  spaces?: MzansiSpace[];
  selectedSpace?: string;
  onSelectSpace?: (spaceId: string) => void;
  onConnectWallet?: () => Promise<void> | void;
  onClaimReward?: () => Promise<void> | void;
  onSendTip?: () => Promise<void> | void;
  walletAddress?: string;
  claimStatus?: string;
}) {
  return (
    <div
      style={{
        position: "fixed",
        left: 12,
        right: 12,
        bottom: 28,
        zIndex: 60,
        borderRadius: 14,
        background: "rgba(255, 255, 255, 0.92)",
        border: "1px solid rgba(0, 119, 73, 0.35)",
        padding: "8px 12px",
        display: "flex",
        gap: 6,
        overflowX: "auto",
        alignItems: "center",
      }}
    >
      {spaces.map((sp) => (
        <button
          key={sp.id}
          type="button"
          onClick={() => onSelectSpace && onSelectSpace(sp.id)}
          style={{
            fontSize: 11,
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: 9999,
            border: "1px solid #007749",
            background: selectedSpace === sp.id ? "#007749" : "#fff",
            color: selectedSpace === sp.id ? "#fff" : "#005c38",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {sp.label}
        </button>
      ))}
      {(onConnectWallet || onClaimReward || onSendTip || walletAddress || claimStatus) && (
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
          {walletAddress && (
            <span>
              {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </span>
          )}
          {claimStatus && <span>{claimStatus}</span>}
          {onConnectWallet && (
            <button type="button" className="mz-follow" onClick={() => void onConnectWallet()}>
              Connect
            </button>
          )}
          {onClaimReward && (
            <button type="button" className="mz-follow" onClick={() => void onClaimReward()}>
              Claim
            </button>
          )}
          {onSendTip && (
            <button type="button" className="mz-follow" onClick={() => void onSendTip()}>
              Tip
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export const CommonUpgrade: React.FC<CommonUpgradeProps> = ({
  pageTitle,
  pageSubtitle,
  watermarkImage,
  watermarkKey,
  currentUser,
  currentUserName,
  currentUserAvatar,
  currentUserId,
  isAuthenticated = false,
  onLoginClick,
  onLogoutClick,
  spaces = [],
  selectedSpace,
  onSelectSpace,
  posts = [],
  showFeed = true,
  onCreatePost,
  onToggleLike,
  onToggleSave,
  onDeletePost,
  onAddComment,
  onSharePost,
  onBlockAuthor,
  suggestedMembers = [],
  onToggleFollow,
  onConnectWallet,
  onClaimReward,
  onSendTip,
  walletAddress,
  claimStatus,
  children,
}) => {
  const router = useRouter();
  const [draftText, setDraftText] = useState<string>("");
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [longPressPost, setLongPressPost] = useState<MzansiPost | null>(null);
  const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string>("");

  const resolvedName = currentUserName || currentUser?.name || currentUser?.username || "Community Member";
  const resolvedAvatar = currentUserAvatar || currentUser?.avatar;
  const resolvedUserId = currentUserId ?? currentUser?.id;

  const bgSrc = useMemo(
    () => resolveWatermarkSrc(watermarkImage || watermarkKey),
    [watermarkImage, watermarkKey]
  );

  const handleShareClick = async (post: MzansiPost) => {
    if (onSharePost) {
      await onSharePost(post);
      return;
    }
    const postIdStr = String(post.id ?? "");
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/dashboard?post=${encodeURIComponent(postIdStr)}`
        : "/dashboard";
    const shareText = (post.text || post.body || post.content || "Freedom Chatter community post").slice(0, 140);
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: "Freedom Chatter", text: shareText, url: shareUrl });
        notify("Post shared.");
        return;
      }
    } catch {}
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        notify("Post link copied to clipboard.");
        return;
      }
    } catch {}
    notify(`Share ready: ${shareUrl}`);
  };

  const notify = (m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg((p: string) => (p === m ? "" : p)), 2600);
  };

  const goProfile = (id?: string | number, name?: string) => {
    router.push(
      id
        ? "/profile?id=" + encodeURIComponent(String(id))
        : name
        ? "/profile?user=" + encodeURIComponent(name)
        : "/profile"
    );
  };

  const renderAvatar = (
    src: string | undefined,
    name: string | undefined,
    size: number,
    onClick?: (e: React.MouseEvent) => void
  ) => (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "9999px",
        padding: 0,
        border: "2px solid #007749",
        overflow: "hidden",
        background: "#fff",
        cursor: onClick ? "pointer" : "default",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={resolveAvatarSrc(src, name)}
        alt={name || "Avatar"}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </button>
  );

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = draftText.trim();
    if (!t) return;
    if (onCreatePost) await onCreatePost({ text: t, space: selectedSpace, editId: editingPostId });
    setDraftText("");
    setEditingPostId(null);
    notify(editingPostId ? "Post updated" : "Post published");
  };

  const handleSharePostInternal = async (post: MzansiPost) => {
    if (onSharePost) {
      await onSharePost(post);
      notify("Post shared");
      return;
    }
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.origin + "/dashboard?post=" + encodeURIComponent(String(post.id))
        : "/dashboard";
    const shareText = (post.text || post.body || post.content || "Freedom Chatter post").slice(0, 140);
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: "Freedom Chatter", text: shareText, url: shareUrl });
        notify("Post shared");
        return;
      }
    } catch {}
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        notify("Link copied to clipboard");
        return;
      }
    } catch {}
    notify("Share link: " + shareUrl);
  };

  const submitComment = async (postId: string | number, e: React.FormEvent) => {
    e.preventDefault();
    const k = String(postId);
    const t = (commentDrafts[k] || "").trim();
    if (!t) return;
    if (onAddComment) await onAddComment(postId, t);
    setCommentDrafts((p: Record<string, string>) => ({ ...p, [k]: "" }));
    notify("Reply added");
  };

  return (
    <div
      className="mz-common-app"
      style={{
        position: "relative",
        minHeight: "100vh",
        backgroundImage: "url(\x27" + bgSrc + "\x27)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div
        className="mz-content"
        style={{
          position: "relative",
          minHeight: "100vh",
          background: "rgba(255, 255, 255, 0.84)",
          backdropFilter: "blur(3px)",
        }}
      >
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "12px 16px",
            background: "rgba(255, 255, 255, 0.92)",
            borderBottom: "1px solid rgba(0, 119, 73, 0.2)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {renderAvatar(resolvedAvatar, resolvedName, 36, () => goProfile(resolvedUserId, resolvedName))}
            <div>
              <button
                type="button"
                onClick={() => goProfile(resolvedUserId, resolvedName)}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  fontSize: 13,
                  fontWeight: 800,
                  color: "#0b0f14",
                  cursor: "pointer",
                }}
              >
                {resolvedName}
              </button>
              <div style={{ fontSize: 11, color: "#007749", fontWeight: 600 }}>
                {isAuthenticated ? "Verified Member" : "Guest Preview"}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button type="button" className="mz-follow" onClick={() => router.push("/dashboard")}>
              Feed
            </button>
            <button type="button" className="mz-follow" onClick={() => router.push("/friends")}>
              Friends
            </button>
            <button type="button" className="mz-follow" onClick={() => router.push("/messages")}>
              Messages
            </button>
            {isAuthenticated ? (
              onLogoutClick && (
                <button type="button" className="mz-follow" onClick={onLogoutClick}>
                  Log out
                </button>
              )
            ) : (
              onLoginClick && (
                <button type="button" className="mz-follow" onClick={onLoginClick}>
                  Log in
                </button>
              )
            )}
          </div>
        </header>

        <main style={{ padding: "24px 16px 88px", display: "grid", gap: 16 }}>
          {toastMsg && (
            <div
              role="status"
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                background: "rgba(255, 255, 255, 0.92)",
                border: "1px solid #007749",
                fontSize: 12,
                fontWeight: 700,
                color: "#005c38",
              }}
            >
              {toastMsg}
            </div>
          )}
          {(pageTitle || pageSubtitle) && (
            <section className="mz-banner" style={{ padding: "18px 20px", borderRadius: 14 }}>
              {pageTitle && <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{pageTitle}</h1>}
              {pageSubtitle && (
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "rgba(11, 15, 20, 0.78)" }}>
                  {pageSubtitle}
                </p>
              )}
            </section>
          )}

          {showFeed && (
            <>
              <form
                onSubmit={submitPost}
                className="mz-composer"
                style={{ display: "grid", gap: 10, padding: 14, borderRadius: 14 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {renderAvatar(resolvedAvatar, resolvedName, 32, () => goProfile(resolvedUserId, resolvedName))}
                  <span style={{ fontSize: 12, fontWeight: 700 }}>
                    {editingPostId ? "Editing post" : "Share an update"}
                  </span>
                </div>
                <textarea
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="What is happening in your community space?"
                  rows={3}
                  style={{
                    width: "100%",
                    borderRadius: 10,
                    padding: 10,
                    border: "1px solid rgba(0, 119, 73, 0.3)",
                    fontSize: 13,
                  }}
                />
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                  {editingPostId && (
                    <button
                      type="button"
                      className="mz-follow"
                      onClick={() => {
                        setEditingPostId(null);
                        setDraftText("");
                      }}
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="mz-follow">
                    {editingPostId ? "Save Changes" : "Post Update"}
                  </button>
                </div>
              </form>

              <div style={{ display: "grid", gap: 12 }}>
                {posts.map((post) => {
                  const authorName = post.authorName || post.author || "Community Member";
                  const body = post.text || post.body || post.content || "";
                  const k = String(post.id);
                  const comments = Array.isArray(post.comments) ? post.comments : [];
                  return (
                    <article
                      key={post.id}
                      className="mz-glass-card"
                      style={{ padding: 14, borderRadius: 14, display: "grid", gap: 10 }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          {renderAvatar(post.avatar, authorName, 36, () => goProfile(post.authorId, authorName))}
                          <div>
                            <button
                              type="button"
                              onClick={() => goProfile(post.authorId, authorName)}
                              style={{
                                background: "transparent",
                                border: "none",
                                padding: 0,
                                fontSize: 13,
                                fontWeight: 700,
                                color: "#0b0f14",
                                cursor: "pointer",
                              }}
                            >
                              {authorName}
                            </button>
                            {post.role && (
                              <div style={{ fontSize: 11, color: "rgba(11, 15, 20, 0.65)" }}>{post.role}</div>
                            )}
                          </div>
                        </div>
                        <button type="button" className="mz-follow" aria-label="Post options" title="Post options" onClick={() => setLongPressPost(post)} style={{ fontWeight: 800, padding: "4px 10px" }}>⋮</button>
                      </div>
                      {body && <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45 }}>{body}</p>}
                      {post.image && (
                        <img
                          src={resolveWatermarkSrc(post.image)}
                          alt={authorName}
                          style={{ width: "100%", maxHeight: 320, objectFit: "cover", borderRadius: 10 }}
                        />
                      )}
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {onToggleLike && (
                          <button
                            type="button"
                            className={post.likedByMe ? "mz-follow followed" : "mz-follow"}
                            onClick={() => void onToggleLike(post.id)}
                          >
                            {post.likedByMe ? "Liked" : "Like"} ({post.likes || 0})
                          </button>
                        )}
                        {onToggleSave && (
                          <button
                            type="button"
                            className={post.savedByMe ? "mz-follow followed" : "mz-follow"}
                            onClick={() => void onToggleSave(post.id)}
                          >
                            {post.savedByMe ? "Saved" : "Save"}
                          </button>
                        )}
                        <button type="button" className="mz-follow" onClick={() => void handleSharePostInternal(post)}>Share</button>
                      </div>
                      {comments.length > 0 && (
                        <div
                          style={{
                            display: "grid",
                            gap: 6,
                            paddingLeft: 10,
                            borderLeft: "2px solid rgba(0, 119, 73, 0.25)",
                          }}
                        >
                          {comments.map((c) => {
                            const cName = c.authorName || c.author || "Member";
                            return (
                              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                {renderAvatar(c.avatar, cName, 24, () => goProfile(c.authorId, cName))}
                                <span style={{ fontSize: 12 }}>
                                  <strong>{cName}: </strong>
                                  {c.text || c.body || c.content || ""}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {onAddComment && (
                        <form onSubmit={(e) => void submitComment(post.id, e)} style={{ display: "flex", gap: 8 }}>
                          <input
                            type="text"
                            value={commentDrafts[k] || ""}
                            onChange={(e) =>
                              setCommentDrafts((p: Record<string, string>) => ({ ...p, [k]: e.target.value }))
                            }
                            placeholder="Write a reply..."
                            style={{
                              flex: 1,
                              borderRadius: 8,
                              padding: "6px 10px",
                              border: "1px solid rgba(0, 0, 0, 0.16)",
                              fontSize: 12,
                            }}
                          />
                          <button type="submit" className="mz-follow">
                            Reply
                          </button>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {suggestedMembers.length > 0 && onToggleFollow && (
            <section className="mz-glass-card" style={{ padding: 14, borderRadius: 14, display: "grid", gap: 8 }}>
              <div className="mz-label" style={{ color: "#007749" }}>
                Suggested Members
              </div>
              {suggestedMembers.map((m) => (
                <div
                  key={m.id}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {renderAvatar(m.avatar, m.name, 32, () => goProfile(m.id, m.name))}
                    <button
                      type="button"
                      onClick={() => goProfile(m.id, m.name)}
                      style={{
                        background: "transparent",
                        border: "none",
                        padding: 0,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {m.name}
                    </button>
                  </div>
                  <button
                    type="button"
                    className={m.following ? "mz-follow followed" : "mz-follow"}
                    onClick={() => void onToggleFollow(m.id)}
                  >
                    {m.following ? "Following" : "Follow"}
                  </button>
                </div>
              ))}
            </section>
          )}

          {children}
        </main>

        {longPressPost && (
          <div
            role="dialog"
            aria-label="Post options"
            onClick={() => setLongPressPost(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 80,
              background: "rgba(0, 0, 0, 0.45)",
              display: "grid",
              placeItems: "center",
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: 320,
                borderRadius: 14,
                padding: 16,
                background: "rgba(255, 255, 255, 0.96)",
                border: "1px solid #007749",
                display: "grid",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: 12, color: "#007749" }}>Post Options</strong>
                <button type="button" className="mz-follow" onClick={() => setLongPressPost(null)}>
                  Close
                </button>
              </div>
              {onSharePost && (
                <button
                  type="button"
                  className="mz-follow"
                  onClick={() => {
                    void onSharePost(longPressPost);
                    setLongPressPost(null);
                  }}
                >
                  Share Post
                </button>
              )}
              {onToggleSave && (
                <button
                  type="button"
                  className="mz-follow"
                  onClick={() => {
                    void onToggleSave(longPressPost.id);
                    setLongPressPost(null);
                  }}
                >
                  {longPressPost.savedByMe ? "Unsave Post" : "Save Post"}
                </button>
              )}
              <button
                type="button"
                className="mz-follow"
                onClick={() => {
                  setEditingPostId(String(longPressPost.id));
                  setDraftText(longPressPost.text || longPressPost.body || longPressPost.content || "");
                  setLongPressPost(null);
                }}
              >
                Edit Post
              </button>
              {onDeletePost && (
                <button
                  type="button"
                  className="mz-follow"
                  onClick={() => {
                    void onDeletePost(longPressPost.id);
                    setLongPressPost(null);
                  }}
                >
                  Delete Post
                </button>
              )}
              {onBlockAuthor && (
                <button
                  type="button"
                  className="mz-follow"
                  onClick={() => {
                    void onBlockAuthor(longPressPost);
                    setLongPressPost(null);
                  }}
                >
                  Block Member
                </button>
              )}
            </div>
          </div>
        )}

        <SwipeUpTaskbar
          spaces={spaces}
          selectedSpace={selectedSpace}
          onSelectSpace={onSelectSpace}
          onConnectWallet={onConnectWallet}
          onClaimReward={onClaimReward}
          onSendTip={onSendTip}
          walletAddress={walletAddress}
          claimStatus={claimStatus}
        />

        <div className="mz-flag-marquee" role="region" aria-label="Community Banner">
          <div className="mz-flag-marquee-track">
            <span>Freedom Chatter • People Shall Govern</span>
            <span>Together We Can Do It • Mzansi Community Network</span>
            <span>Freedom Chatter • People Shall Govern</span>
          </div>
        </div>
      </div>
    </div>
  );
};
