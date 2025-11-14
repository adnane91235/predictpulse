import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle } from "lucide-react";

interface CommentItemProps {
  comment: any;
  user: any;
  depth?: number;
  onLike: (commentId: string) => void;
  onDelete: (commentId: string) => void;
  onReply: (commentId: string) => void;
  getLikeCount: (commentId: string) => number;
  hasUserLiked: (commentId: string) => boolean;
  replyingTo: string | null;
  replyContent: string;
  setReplyContent: (content: string) => void;
  setReplyingTo: (id: string | null) => void;
  handleReplySubmit: (parentId: string) => void;
  submitting: boolean;
}

export default function CommentItem({
  comment,
  user,
  depth = 0,
  onLike,
  onDelete,
  onReply,
  getLikeCount,
  hasUserLiked,
  replyingTo,
  replyContent,
  setReplyContent,
  setReplyingTo,
  handleReplySubmit,
  submitting,
}: CommentItemProps) {
  const maxDepth = 3;
  const isNested = depth > 0;

  return (
    <div style={{ marginLeft: isNested ? "32px" : "0" }}>
      <div
        style={{
          padding: 16,
          background: isNested ? "var(--pp-surface)" : "var(--pp-surface-elevated)",
          borderRadius: 6,
          display: "flex",
          gap: 12,
          borderLeft: isNested ? "3px solid var(--pp-line)" : "none",
          marginBottom: 12,
        }}
      >
        {/* Avatar */}
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            border: "2px solid var(--pp-line)",
            background: comment.users.avatar_url ? "transparent" : "var(--pp-chip)",
            overflow: "hidden",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {comment.users.avatar_url ? (
            <img
              src={comment.users.avatar_url}
              alt={`${comment.users.username} avatar`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.parentElement!.innerHTML =
                  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--pp-text-secondary)"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>';
              }}
            />
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ color: "var(--pp-text-secondary)" }}
            >
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          )}
        </div>

        {/* Comment content */}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span
                style={{
                  fontWeight: 600,
                  fontSize: "14px",
                  color: "var(--pp-text)",
                }}
              >
                {comment.users.username}
              </span>
              <span
                style={{
                  fontSize: "11px",
                  color: "var(--pp-muted)",
                  fontFamily: "monospace",
                }}
              >
                {comment.users.wallet_address.slice(0, 6)}...
                {comment.users.wallet_address.slice(-4)}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: "11px", color: "var(--pp-text-secondary)" }}>
                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
              </span>
              {user?.id === comment.user_id && (
                <button
                  onClick={() => onDelete(comment.id)}
                  style={{
                    padding: "4px 8px",
                    background: "transparent",
                    color: "var(--pp-negative)",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "11px",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--pp-negative-light)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "14px",
              lineHeight: "1.5",
              color: "var(--pp-text)",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              marginBottom: "8px",
            }}
          >
            {comment.content}
          </p>

          {/* Action buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => onLike(comment.id)}
              disabled={!user}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 8px",
                background: hasUserLiked(comment.id) ? "var(--pp-positive-light)" : "transparent",
                color: hasUserLiked(comment.id) ? "var(--pp-positive)" : "var(--pp-text-secondary)",
                border: "1px solid",
                borderColor: hasUserLiked(comment.id) ? "var(--pp-positive)" : "var(--pp-line)",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: 500,
                cursor: user ? "pointer" : "not-allowed",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                if (user) {
                  e.currentTarget.style.background = hasUserLiked(comment.id)
                    ? "var(--pp-positive-light)"
                    : "var(--pp-chip)";
                  e.currentTarget.style.borderColor = "var(--pp-positive)";
                }
              }}
              onMouseLeave={(e) => {
                if (user) {
                  e.currentTarget.style.background = hasUserLiked(comment.id)
                    ? "var(--pp-positive-light)"
                    : "transparent";
                  e.currentTarget.style.borderColor = hasUserLiked(comment.id)
                    ? "var(--pp-positive)"
                    : "var(--pp-line)";
                }
              }}
            >
              <Heart size={14} fill={hasUserLiked(comment.id) ? "currentColor" : "none"} />
              <span>{getLikeCount(comment.id)}</span>
            </button>

            {depth < maxDepth && (
              <button
                onClick={() => onReply(comment.id)}
                disabled={!user}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 8px",
                  background: "transparent",
                  color: "var(--pp-text-secondary)",
                  border: "1px solid var(--pp-line)",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: 500,
                  cursor: user ? "pointer" : "not-allowed",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  if (user) {
                    e.currentTarget.style.background = "var(--pp-chip)";
                    e.currentTarget.style.borderColor = "var(--pp-primary)";
                    e.currentTarget.style.color = "var(--pp-primary)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (user) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderColor = "var(--pp-line)";
                    e.currentTarget.style.color = "var(--pp-text-secondary)";
                  }
                }}
              >
                <MessageCircle size={14} />
                <span>Reply</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reply form */}
      {replyingTo === comment.id && (
        <div style={{ marginLeft: "32px", marginBottom: "12px" }}>
          <textarea
            placeholder={`Reply to ${comment.users.username}...`}
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            maxLength={1000}
            style={{
              width: "100%",
              padding: "12px",
              background: "var(--pp-surface)",
              border: "1px solid var(--pp-line)",
              borderRadius: "6px",
              fontSize: "14px",
              color: "var(--pp-text)",
              minHeight: "60px",
              resize: "vertical",
              fontFamily: "inherit",
              marginBottom: 8,
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "var(--pp-text-secondary)" }}>
              {replyContent.length}/1000
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => {
                  setReplyingTo(null);
                  setReplyContent("");
                }}
                style={{
                  padding: "6px 12px",
                  background: "transparent",
                  color: "var(--pp-text-secondary)",
                  border: "1px solid var(--pp-line)",
                  borderRadius: "6px",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleReplySubmit(comment.id)}
                disabled={submitting || !replyContent.trim()}
                style={{
                  padding: "6px 12px",
                  background: submitting || !replyContent.trim() ? "var(--pp-chip)" : "var(--pp-primary)",
                  color: submitting || !replyContent.trim() ? "var(--pp-text-secondary)" : "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: submitting || !replyContent.trim() ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                }}
              >
                {submitting ? "Posting..." : "Reply"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div>
          {comment.replies.map((reply: any) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              user={user}
              depth={depth + 1}
              onLike={onLike}
              onDelete={onDelete}
              onReply={onReply}
              getLikeCount={getLikeCount}
              hasUserLiked={hasUserLiked}
              replyingTo={replyingTo}
              replyContent={replyContent}
              setReplyContent={setReplyContent}
              setReplyingTo={setReplyingTo}
              handleReplySubmit={handleReplySubmit}
              submitting={submitting}
            />
          ))}
        </div>
      )}
    </div>
  );
}
