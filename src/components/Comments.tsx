import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { Heart } from "lucide-react";
import CommentItem from "./CommentItem";

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  parent_comment_id?: string;
  users: {
    username: string;
    wallet_address: string;
    avatar_url?: string;
  };
  replies?: Comment[];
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
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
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
        parent_comment_id,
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
      // Organize comments into threads
      const commentsMap = new Map<string, Comment>();
      const rootComments: Comment[] = [];

      // First pass: create map of all comments
      (data || []).forEach(comment => {
        commentsMap.set(comment.id, { ...comment, replies: [] });
      });

      // Second pass: organize into threads
      commentsMap.forEach(comment => {
        if (comment.parent_comment_id) {
          const parent = commentsMap.get(comment.parent_comment_id);
          if (parent) {
            parent.replies = parent.replies || [];
            parent.replies.push(comment);
          }
        } else {
          rootComments.push(comment);
        }
      });

      setComments(rootComments);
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

  const handleReply = async (parentId: string) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please connect your wallet to reply",
        variant: "destructive",
      });
      return;
    }

    if (!replyContent.trim()) {
      toast({
        title: "Reply is empty",
        description: "Please enter a reply",
        variant: "destructive",
      });
      return;
    }

    if (replyContent.length > 1000) {
      toast({
        title: "Reply too long",
        description: "Replies must be less than 1000 characters",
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
        content: replyContent.trim(),
        parent_comment_id: parentId,
      });

    if (error) {
      toast({
        title: "Error posting reply",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Reply posted",
        description: "Your reply has been added successfully",
      });
      setReplyContent("");
      setReplyingTo(null);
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
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              user={user}
              depth={0}
              onLike={handleLike}
              onDelete={handleDelete}
              onReply={(id) => setReplyingTo(id)}
              getLikeCount={getLikeCount}
              hasUserLiked={hasUserLiked}
              replyingTo={replyingTo}
              replyContent={replyContent}
              setReplyContent={setReplyContent}
              setReplyingTo={setReplyingTo}
              handleReplySubmit={handleReply}
              submitting={submitting}
            />
          ))}
        </div>
      )}
    </div>
  );
}
