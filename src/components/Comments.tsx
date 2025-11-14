import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { Heart } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  users: {
    username: string;
    wallet_address: string;
    avatar_url?: string;
  };
}

interface CommentReaction {
  comment_id: string;
  user_id: string;
  reaction_type: string;
}

interface CommentsProps {
  marketId: string;
}

export default function Comments({ marketId }: CommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [reactions, setReactions] = useState<Record<string, CommentReaction[]>>({});
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchComments();
    fetchReactions();
    
    // Subscribe to new comments
    const commentsChannel = supabase
      .channel(`comments:${marketId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `market_id=eq.${marketId}`
        },
        () => {
          fetchComments();
        }
      )
      .subscribe();

    // Subscribe to reactions
    const reactionsChannel = supabase
      .channel(`reactions:${marketId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comment_reactions'
        },
        () => {
          fetchReactions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(commentsChannel);
      supabase.removeChannel(reactionsChannel);
    };
  }, [marketId]);

  const fetchReactions = async () => {
    const { data, error } = await supabase
      .from('comment_reactions')
      .select('comment_id, user_id, reaction_type');

    if (error) {
      console.error('Error fetching reactions:', error);
    } else {
      // Group reactions by comment_id
      const grouped = (data || []).reduce((acc, reaction) => {
        if (!acc[reaction.comment_id]) {
          acc[reaction.comment_id] = [];
        }
        acc[reaction.comment_id].push(reaction);
        return acc;
      }, {} as Record<string, CommentReaction[]>);
      setReactions(grouped);
    }
  };

  const handleLike = async (commentId: string) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please connect your wallet to like comments",
        variant: "destructive",
      });
      return;
    }

    const userReaction = reactions[commentId]?.find(
      r => r.user_id === user.id && r.reaction_type === 'like'
    );

    if (userReaction) {
      // Unlike
      const { error } = await supabase
        .from('comment_reactions')
        .delete()
        .eq('comment_id', commentId)
        .eq('user_id', user.id)
        .eq('reaction_type', 'like');

      if (error) {
        console.error('Error removing like:', error);
        toast({
          title: "Error",
          description: "Failed to unlike comment",
          variant: "destructive",
        });
      }
    } else {
      // Like
      const { error } = await supabase
        .from('comment_reactions')
        .insert({
          comment_id: commentId,
          user_id: user.id,
          reaction_type: 'like'
        });

      if (error) {
        console.error('Error adding like:', error);
        toast({
          title: "Error",
          description: "Failed to like comment",
          variant: "destructive",
        });
      }
    }

    fetchReactions();
  };

  const getLikeCount = (commentId: string) => {
    return reactions[commentId]?.filter(r => r.reaction_type === 'like').length || 0;
  };

  const hasUserLiked = (commentId: string) => {
    if (!user) return false;
    return reactions[commentId]?.some(
      r => r.user_id === user.id && r.reaction_type === 'like'
    ) || false;
  };

  const fetchComments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('comments')
      .select(`
        id,
        content,
        created_at,
        user_id,
        users (
          username,
          wallet_address,
          avatar_url
        )
      `)
      .eq('market_id', marketId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching comments:', error);
    } else {
      setComments(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please connect your wallet to comment",
        variant: "destructive",
      });
      return;
    }

    if (!newComment.trim()) {
      toast({
        title: "Comment is empty",
        description: "Please enter a comment",
        variant: "destructive",
      });
      return;
    }

    if (newComment.length > 1000) {
      toast({
        title: "Comment too long",
        description: "Comments must be less than 1000 characters",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    
    const { error } = await supabase
      .from('comments')
      .insert({
        market_id: marketId,
        user_id: user.id,
        content: newComment.trim(),
      });

    if (error) {
      toast({
        title: "Error posting comment",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Comment posted",
        description: "Your comment has been added successfully",
      });
      setNewComment("");
      fetchComments();
    }
    
    setSubmitting(false);
  };

  const handleDelete = async (commentId: string) => {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId);

    if (error) {
      toast({
        title: "Error deleting comment",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Comment deleted",
        description: "Your comment has been removed",
      });
      fetchComments();
    }
  };

  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ margin: "0 0 16px 0", fontSize: "16px", fontWeight: 600, color: "var(--pp-text)" }}>
        Comments {comments.length > 0 && `(${comments.length})`}
      </h3>
      
      {user && (
        <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
          <textarea
            placeholder="Share your thoughts on this market..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            maxLength={1000}
            style={{
              width: "100%",
              padding: "12px",
              background: "var(--pp-surface)",
              border: "1px solid var(--pp-line)",
              borderRadius: "6px",
              fontSize: "14px",
              color: "var(--pp-text)",
              minHeight: "80px",
              resize: "vertical",
              fontFamily: "inherit",
              marginBottom: 8
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "var(--pp-text-secondary)" }}>
              {newComment.length}/1000
            </span>
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              style={{
                padding: "8px 16px",
                background: submitting || !newComment.trim() ? "var(--pp-chip)" : "var(--pp-primary)",
                color: submitting || !newComment.trim() ? "var(--pp-text-secondary)" : "#fff",
                border: "none",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: 500,
                cursor: submitting || !newComment.trim() ? "not-allowed" : "pointer",
                transition: "all 0.2s"
              }}
            >
              {submitting ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </form>
      )}

      {!user && (
        <div style={{ 
          padding: 16, 
          background: "var(--pp-surface-elevated)", 
          borderRadius: 6,
          marginBottom: 24,
          textAlign: "center"
        }}>
          <p style={{ margin: 0, color: "var(--pp-text-secondary)", fontSize: "13px" }}>
            Connect your wallet to join the discussion
          </p>
        </div>
      )}

      {loading ? (
        <div style={{ padding: 24, textAlign: "center", color: "var(--pp-text-secondary)", fontSize: "13px" }}>
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <div style={{ padding: 24, textAlign: "center", color: "var(--pp-muted)", fontSize: "13px" }}>
          No comments yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {comments.map((comment) => (
            <div
              key={comment.id}
              style={{
                padding: 16,
                background: "var(--pp-surface-elevated)",
                borderRadius: 6,
                display: "flex",
                gap: 12
              }}
            >
              {/* Avatar */}
              <div style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                border: "2px solid var(--pp-line)",
                background: comment.users.avatar_url ? "transparent" : "var(--pp-chip)",
                overflow: "hidden",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                {comment.users.avatar_url ? (
                  <img 
                    src={comment.users.avatar_url} 
                    alt={`${comment.users.username} avatar`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover"
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      e.currentTarget.parentElement!.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--pp-text-secondary)"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>';
                    }}
                  />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--pp-text-secondary)" }}>
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                )}
              </div>

              {/* Comment content */}
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "flex-start"
                }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ 
                      fontWeight: 600, 
                      fontSize: "14px",
                      color: "var(--pp-text)",
                    }}>
                      {comment.users.username}
                    </span>
                    <span style={{ 
                      fontSize: "11px", 
                      color: "var(--pp-muted)",
                      fontFamily: "monospace",
                    }}>
                      {comment.users.wallet_address.slice(0, 6)}...{comment.users.wallet_address.slice(-4)}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: "11px", color: "var(--pp-text-secondary)" }}>
                      {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                    </span>
                    {user?.id === comment.user_id && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        style={{
                          padding: "4px 8px",
                          background: "transparent",
                          color: "var(--pp-negative)",
                          border: "none",
                          borderRadius: "4px",
                          fontSize: "11px",
                          cursor: "pointer",
                          transition: "all 0.2s"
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
                <p style={{ 
                  margin: 0, 
                  fontSize: "14px", 
                  lineHeight: "1.5",
                  color: "var(--pp-text)",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  marginBottom: "8px"
                }}>
                  {comment.content}
                </p>
                
                {/* Like button */}
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <button
                    onClick={() => handleLike(comment.id)}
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
                      transition: "all 0.2s"
                    }}
                    onMouseEnter={(e) => {
                      if (user) {
                        e.currentTarget.style.background = hasUserLiked(comment.id) ? "var(--pp-positive-light)" : "var(--pp-chip)";
                        e.currentTarget.style.borderColor = "var(--pp-positive)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (user) {
                        e.currentTarget.style.background = hasUserLiked(comment.id) ? "var(--pp-positive-light)" : "transparent";
                        e.currentTarget.style.borderColor = hasUserLiked(comment.id) ? "var(--pp-positive)" : "var(--pp-line)";
                      }
                    }}
                  >
                    <Heart 
                      size={14} 
                      fill={hasUserLiked(comment.id) ? "currentColor" : "none"}
                      style={{ transition: "all 0.2s" }}
                    />
                    <span>{getLikeCount(comment.id)}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
