"use client";

import React, { useMemo, useState, useRef } from "react";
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
      {spaces.map((sp: any, idx: number) => {
        const spLabel = sp.label || sp.name || sp.title || String(sp.id || "Space");
        const spIcon = sp.icon || sp.emoji || "";
        return (
          <button
            key={String(sp.id || spLabel || idx)}
            type="button"
            className={selectedSpace === spLabel ? "mz-follow followed" : "mz-follow"}
            onClick={() => onSelectSpace && onSelectSpace(spLabel)}
          >
            {spIcon ? `${spIcon} ${spLabel}` : spLabel}
          </button>
        );
      })}
    </div>
  );
};

export const CommonUpgrade: React.FC<CommonUpgradeProps> = ({
  currentUser,
  posts = [],
  spaces = [],
  suggestedMembers = [],
  selectedSpace = "Community",
  showFeed = true,
  pageTitle,
  pageSubtitle,
  watermarkKey = "image1",
  walletAddress,
  claimStatus,
  onSelectSpace,
  onCreatePost,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onDeletePost,
  onSharePost,
  onBlockAuthor,
  onToggleFollow,
  onConnectWallet,
  onClaimReward,
  onSendTip,
  onLoginClick,
  onLogoutClick,
  children,
}) => {
  const router = useRouter();
  const [draftText, setDraftText] = useState("");
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState("");
  const [longPressPost, setLongPressPost] = useState<MzansiPost | null>(null);
  const [taskbarOpen, setTaskbarOpen] = useState<boolean>(false);
  const longPressTimerRef = useRef<number | null>(null);

  const startPostLongPress = (targetPost: MzansiPost) => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
    }
    longPressTimerRef.current = window.setTimeout(() => {
      setLongPressPost(targetPost);
    }, 450);
  };

  const cancelPostLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };
  const [attachedMedia, setAttachedMedia] = useState<string>("");
  const [uploadingMedia, setUploadingMedia] = useState<boolean>(false);

  const resolvedUserId = currentUser?.id ? String(currentUser.id) : "me";
  const resolvedName = currentUser?.name || currentUser?.fullName || "ndtki9rm";
  const resolvedAvatar = currentUser?.avatar;
  const isAuthenticated = Boolean(currentUser && currentUser.id && currentUser.id !== "guest");
  const bgSrc = resolveWatermarkSrc(watermarkKey);

  const notify = (m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg(""), 3200);
  };

  const goProfile = (uid?: string | number, uname?: string) => {
    router.push(
      uid && String(uid) !== resolvedUserId
        ? `/profile?userId=${encodeURIComponent(String(uid))}&name=${encodeURIComponent(uname || "Member")}`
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

  const handleFeedMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      let mediaUrl = "";
      const cloudMod: any = await (async () => { try { return await import("../lib/cloudinary"); } catch { return null; } })();
      const cloudFn = cloudMod?.cloudFn || cloudMod?.uploadToCloudinary || cloudMod?.default;
      if (typeof cloudFn === "function") {
        const res = await cloudFn(file);
        mediaUrl = typeof res === "string" ? res : (res?.secure_url || res?.url || "");
      }
      if (!mediaUrl && typeof FileReader !== "undefined") {
        mediaUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.onerror = () => resolve("");
          reader.readAsDataURL(file);
        });
      }
      if (mediaUrl) {
        setAttachedMedia(mediaUrl);
        notify("Media attached to post");
      } else {
        notify("Could not attach selected file");
      }
    } catch {
      notify("Upload failed — try another image");
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  };

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = draftText.trim();
    if (!t) return;
    if (onCreatePost) await onCreatePost({ text: t, space: selectedSpace, editId: editingPostId });
    setDraftText("");
    setEditingPostId(null);
    setAttachedMedia("");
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
        backgroundImage: "url('" + bgSrc + "')",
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
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 16px",
            background: "#ffffff",
            borderBottom: "1px solid rgba(0, 119, 73, 0.22)",
            boxShadow: "0 2px 10px rgba(11, 15, 20, 0.08)",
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
        </header>

        <main style={{ padding: "84px 16px 88px", display: "grid", gap: 16 }}>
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <label
                      className="mz-follow"
                      style={{ cursor: "pointer", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6 }}
                    >
                      <span>{uploadingMedia ? "Uploading..." : "Upload Media"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleFeedMediaUpload(e)}
                        style={{ display: "none" }}
                      />
                    </label>
                    <button
                      type="button"
                      className="mz-follow"
                      onClick={() => router.push("/podcast")}
                      style={{ fontSize: 12, fontWeight: 700, color: "#de3831", borderColor: "#de3831" }}
                    >
                      🔴 Live Stream
                    </button>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
                </div>
                {attachedMedia && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <img
                      src={attachedMedia}
                      alt="Selected upload preview"
                      style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid #007749" }}
                    />
                    <button
                      type="button"
                      className="mz-follow"
                      onClick={() => setAttachedMedia("")}
                      style={{ fontSize: 11 }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <div style={{ display: "grid", gap: 12 }}>
                {posts.map((post) => {
                  const authorName = post.authorName || post.author || "Community Member";
                  const body = post.text || post.body || post.content || "";
                  const k = String(post.id);
                  const comments = Array.isArray(post.comments)
                    ? post.comments
                    : Array.isArray((post as any).replies)
                      ? (post as any).replies
                      : [];
                  return (
                    <article key={post.id} className="mz-glass-card"
                      style={{ padding: 14, borderRadius: 14, display: "grid", gap: 10 }}
                     onPointerDown={() => startPostLongPress(post)} onPointerUp={cancelPostLongPress} onPointerLeave={cancelPostLongPress} onPointerCancel={cancelPostLongPress} onContextMenu={(e) => { e.preventDefault(); setLongPressPost(post); }}>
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
                           aria-label={post.likedByMe ? "Unlike post" : "Like post"} title={post.likedByMe ? "Liked" : "Like"} style={{ fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
  <span>{post.likedByMe ? "❤️" : "👍"}</span>
  <span>{post.likes || 0}</span>
</button>
                        )}
                        {onToggleSave && (
                          <button
                            type="button"
                            className={post.savedByMe ? "mz-follow followed" : "mz-follow"}
                            onClick={() => void onToggleSave(post.id)}
                           aria-label={post.savedByMe ? "Remove saved post" : "Save post"} title={post.savedByMe ? "Saved" : "Save"} style={{ fontSize: 14, lineHeight: 1, cursor: "pointer" }}>
  {post.savedByMe ? "🔖" : "📑"}
</button>
                        )}
                        <button type="button" className="mz-follow" onClick={() => void handleSharePostInternal(post)} aria-label="Share post" title="Share post" style={{ fontSize: 14, lineHeight: 1, cursor: "pointer" }}>
  ↗️
</button>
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
                          {comments.map((c: any) => {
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
              zIndex: 999,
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
                  style={{ textAlign: "left" }}
                  onClick={() => {
                    void onBlockAuthor(longPressPost);
                    setLongPressPost(null);
                  }}
                >
                  Block Member
                </button>
              )}
              <button
                type="button"
                className="mz-follow"
                style={{ textAlign: "left" }}
                onClick={() => {
                  const origin = typeof window !== "undefined" ? window.location.origin : "";
                  const treeUrl = `${origin}/dashboard?postId=${encodeURIComponent(String(longPressPost.id))}&tree=1`;
                  try {
                    void navigator.clipboard?.writeText(treeUrl);
                  } catch {}
                  notify(`🌳 Tree link: ${treeUrl}`);
                  setLongPressPost(null);
                }}
              >
                🌳 Tree Link
              </button>
              <button
                type="button"
                className="mz-follow"
                style={{ textAlign: "left", color: "#b91c1c" }}
                onClick={() => {
                  notify("Post reported to moderators");
                  setLongPressPost(null);
                }}
              >
                Report Post
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          aria-label={taskbarOpen ? "Hide taskbar" : "Open taskbar"}
          title={taskbarOpen ? "Hide taskbar" : "Open taskbar"}
          onClick={() => setTaskbarOpen((prev) => !prev)}
          style={{
            position: "fixed",
            bottom: 42,
            right: 16,
            zIndex: 70,
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: "1px solid rgba(0, 119, 73, 0.35)",
            background: "rgba(255, 255, 255, 0.95)",
            color: "#005c38",
            fontSize: 14,
            fontWeight: 800,
            display: "grid",
            placeItems: "center",
            boxShadow: "0 6px 18px rgba(0, 0, 0, 0.14)",
            cursor: "pointer",
          }}
        >
          {taskbarOpen ? "▼" : "▲"}
        </button>

        {taskbarOpen && (
          <>
            <nav
              aria-label="Emoji navigation taskbar"
              style={{
                position: "fixed",
                top: 68,
                right: 62,
                zIndex: 65,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                maxWidth: "calc(100vw - 84px)",
                alignItems: "center",
                gap: 6,
                padding: "6px 10px",
                borderRadius: 24,
                background: "rgba(255, 255, 255, 0.96)",
                border: "1px solid rgba(0, 119, 73, 0.28)",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
                backdropFilter: "blur(8px)",
              }}
            >
              <button
                type="button"
                className="mz-follow"
                aria-label="Feed"
                title="Feed"
                onClick={() => {
                  setTaskbarOpen(false);
                  router.push("/dashboard");
                }}
                style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
              >
                🏠
              </button>
              <button
                type="button"
                className="mz-follow"
                aria-label="Friends"
                title="Friends"
                onClick={() => {
                  setTaskbarOpen(false);
                  router.push("/friends");
                }}
                style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
              >
                👥
              </button>
              <button
                type="button"
                className="mz-follow"
                aria-label="Messages"
                title="Messages"
                onClick={() => {
                  setTaskbarOpen(false);
                  router.push("/messages");
                }}
                style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
              >
                💬
              </button>
              <button
                type="button"
                className="mz-follow"
                aria-label="Groups"
                title="Groups"
                onClick={() => {
                  setTaskbarOpen(false);
                  router.push("/groups");
                }}
                style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
              >
                🛡️
              </button>
              <button
                type="button"
                className="mz-follow"
                aria-label="Pages"
                title="Pages"
                onClick={() => {
                  setTaskbarOpen(false);
                  router.push("/pages");
                }}
                style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
              >
                📄
              </button>
              <button
                type="button"
                className="mz-follow"
                aria-label="Podcast"
                title="Podcast"
                onClick={() => {
                  setTaskbarOpen(false);
                  router.push("/podcast");
                }}
                style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
              >
                🎙️
              </button>
              {isAuthenticated ? (
                onLogoutClick && (
                  <button
                    type="button"
                    className="mz-follow"
                    aria-label="Log out"
                    title="Log out"
                    onClick={() => {
                      setTaskbarOpen(false);
                      onLogoutClick();
                    }}
                    style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
                  >
                    🔒
                  </button>
                )
              ) : (
                onLoginClick && (
                  <button
                    type="button"
                    className="mz-follow"
                    aria-label="Log in"
                    title="Log in"
                    onClick={() => {
                      setTaskbarOpen(false);
                      onLoginClick();
                    }}
                    style={{ fontSize: 16, lineHeight: 1, padding: "6px 10px", cursor: "pointer" }}
                  >
                    🔑
                  </button>
                )
              )}
            </nav>

            <div
              data-top-right-taskbar="true"
              style={{
                position: "fixed",
                top: 118,
                right: 16,
                zIndex: 64,
                maxWidth: "min(420px, calc(100vw - 32px))",
              }}
            >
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
            </div>
          </>
        )}

        <div
          className="mz-flag-marquee"
          role="region"
          aria-label="Community Banner"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 55,
          }}
        >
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
