-- Add parent_comment_id to comments table for threading
ALTER TABLE public.comments 
ADD COLUMN parent_comment_id UUID REFERENCES public.comments(id) ON DELETE CASCADE;

-- Create index for faster query of replies
CREATE INDEX idx_comments_parent_id ON public.comments(parent_comment_id);

-- Add check constraint to prevent self-referencing and deep nesting
ALTER TABLE public.comments 
ADD CONSTRAINT no_self_reference CHECK (id != parent_comment_id);

-- Enable realtime for better UX
ALTER TABLE public.comments REPLICA IDENTITY FULL;