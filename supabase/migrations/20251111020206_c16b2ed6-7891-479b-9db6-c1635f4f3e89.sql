-- Create comments table
CREATE TABLE public.comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  market_id UUID NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view comments"
ON public.comments
FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can create comments"
ON public.comments
FOR INSERT
WITH CHECK (
  user_id = (((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text))::uuid
);

CREATE POLICY "Users can update own comments"
ON public.comments
FOR UPDATE
USING (
  user_id = (((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text))::uuid
);

CREATE POLICY "Users can delete own comments"
ON public.comments
FOR DELETE
USING (
  user_id = (((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text))::uuid
);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_comments_updated_at
BEFORE UPDATE ON public.comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better query performance
CREATE INDEX idx_comments_market_id ON public.comments(market_id);
CREATE INDEX idx_comments_user_id ON public.comments(user_id);