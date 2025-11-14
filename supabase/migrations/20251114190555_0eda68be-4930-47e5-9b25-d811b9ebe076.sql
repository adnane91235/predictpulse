-- Create comment_reactions table
CREATE TABLE public.comment_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  comment_id UUID NOT NULL REFERENCES public.comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  reaction_type TEXT NOT NULL DEFAULT 'like',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(comment_id, user_id, reaction_type)
);

-- Enable RLS
ALTER TABLE public.comment_reactions ENABLE ROW LEVEL SECURITY;

-- Anyone can view reactions
CREATE POLICY "Anyone can view comment reactions" 
ON public.comment_reactions 
FOR SELECT 
USING (true);

-- Authenticated users can add reactions
CREATE POLICY "Authenticated users can add reactions" 
ON public.comment_reactions 
FOR INSERT 
WITH CHECK (user_id = (((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text))::uuid);

-- Users can remove their own reactions
CREATE POLICY "Users can delete own reactions" 
ON public.comment_reactions 
FOR DELETE 
USING (user_id = (((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text))::uuid);

-- Create index for faster queries
CREATE INDEX idx_comment_reactions_comment_id ON public.comment_reactions(comment_id);
CREATE INDEX idx_comment_reactions_user_id ON public.comment_reactions(user_id);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.comment_reactions;