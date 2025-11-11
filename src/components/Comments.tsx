import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  users: {
    username: string;
    wallet_address: string;
  };
}

interface CommentsProps {
  marketId: string;
}

export default function Comments({ marketId }: CommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchComments();
    
    // Subscribe to new comments
    const channel = supabase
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

    return () => {
      supabase.removeChannel(channel);
    };
  }, [marketId]);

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
          wallet_address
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
    <div className="card" style={{ padding: 16 }}>
      <h4 style={{ marginTop: 0 }}>Comments ({comments.length})</h4>
      
      {user && (
        <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
          <textarea
            className="input"
            placeholder="Share your thoughts on this market..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            maxLength={1000}
            style={{
              width: "100%",
              marginBottom: 8,
              resize: "vertical",
              fontSize: "14px",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "var(--pp-muted)" }}>
              {newComment.length}/1000
            </span>
            <Button 
              type="submit" 
              disabled={submitting || !newComment.trim()}
              size="sm"
            >
              {submitting ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        </form>
      )}

      {!user && (
        <div style={{ 
          padding: 16, 
          background: "var(--pp-surface-hover)", 
          borderRadius: 8,
          marginBottom: 24,
          textAlign: "center"
        }}>
          <p style={{ margin: 0, opacity: 0.75, fontSize: "14px" }}>
            Connect your wallet to join the discussion
          </p>
        </div>
      )}

      {loading ? (
        <div style={{ padding: 24, textAlign: "center", opacity: 0.6 }}>
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <div style={{ padding: 24, textAlign: "center", opacity: 0.6 }}>
          No comments yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {comments.map((comment) => (
            <div
              key={comment.id}
              style={{
                padding: 12,
                background: "var(--pp-surface-hover)",
                borderRadius: 8,
                borderLeft: "3px solid var(--pp-primary)",
              }}
            >
              <div style={{ 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "flex-start",
                marginBottom: 8 
              }}>
                <div>
                  <div style={{ 
                    fontWeight: 600, 
                    fontSize: "14px",
                    color: "var(--pp-text)",
                  }}>
                    {comment.users.username}
                  </div>
                  <div style={{ 
                    fontSize: "12px", 
                    color: "var(--pp-muted)",
                    fontFamily: "monospace",
                  }}>
                    {comment.users.wallet_address.slice(0, 8)}...{comment.users.wallet_address.slice(-6)}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: "12px", color: "var(--pp-muted)" }}>
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                  {user?.id === comment.user_id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(comment.id)}
                      style={{ padding: "4px 8px", height: "auto", fontSize: "12px" }}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
              <p style={{ 
                margin: 0, 
                fontSize: "14px", 
                color: "var(--pp-text-secondary)",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}>
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
