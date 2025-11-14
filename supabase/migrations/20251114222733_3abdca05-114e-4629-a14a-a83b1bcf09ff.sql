-- Multi-Outcome Markets Migration

-- 1. Add new fields to markets table for de-duplication
ALTER TABLE public.markets
ADD COLUMN canonical_topic TEXT,
ADD COLUMN canonical_params JSONB,
ADD COLUMN source TEXT,
ADD COLUMN source_id TEXT;

-- 2. Add label and color fields to outcomes table
ALTER TABLE public.outcomes
ADD COLUMN label TEXT,
ADD COLUMN color TEXT;

-- 3. Backfill existing YES/NO outcomes with labels
UPDATE public.outcomes SET label = key WHERE label IS NULL;

-- 4. Make label NOT NULL after backfill
ALTER TABLE public.outcomes
ALTER COLUMN label SET NOT NULL;

-- 5. Create new positions table with per-outcome structure
CREATE TABLE public.positions_new (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  market_id UUID NOT NULL,
  outcome_key TEXT NOT NULL,
  shares NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, market_id, outcome_key)
);

-- 6. Enable RLS on new positions table
ALTER TABLE public.positions_new ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own positions" 
ON public.positions_new 
FOR SELECT 
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text)::uuid);

-- 7. Migrate existing positions data
INSERT INTO public.positions_new (user_id, market_id, outcome_key, shares, created_at, updated_at)
SELECT user_id, market_id, 'YES', yes_shares, created_at, updated_at
FROM public.positions
WHERE yes_shares > 0;

INSERT INTO public.positions_new (user_id, market_id, outcome_key, shares, created_at, updated_at)
SELECT user_id, market_id, 'NO', no_shares, created_at, updated_at
FROM public.positions
WHERE no_shares > 0;

-- 8. Drop old positions table and rename new one
DROP TABLE public.positions;
ALTER TABLE public.positions_new RENAME TO positions;

-- 9. Update trades table to use outcome_key instead of side
ALTER TABLE public.trades
ADD COLUMN outcome_key TEXT;

-- 10. Backfill trades with outcome_key from side
UPDATE public.trades
SET outcome_key = CASE 
  WHEN side IN ('BUY_YES', 'SELL_YES') THEN 'YES'
  WHEN side IN ('BUY_NO', 'SELL_NO') THEN 'NO'
  ELSE side
END
WHERE outcome_key IS NULL;

-- 11. Make outcome_key NOT NULL and update side to BUY/SELL
ALTER TABLE public.trades
ALTER COLUMN outcome_key SET NOT NULL;

UPDATE public.trades
SET side = CASE 
  WHEN side IN ('BUY_YES', 'BUY_NO') THEN 'BUY'
  WHEN side IN ('SELL_YES', 'SELL_NO') THEN 'SELL'
  ELSE side
END;

-- 12. Add index for de-duplication
CREATE INDEX idx_markets_canonical ON public.markets(canonical_topic, canonical_params);
CREATE UNIQUE INDEX idx_markets_canonical_unique ON public.markets(canonical_topic, (canonical_params::text)) 
WHERE canonical_topic IS NOT NULL;

-- 13. Add reference outcome key to candles for multi-outcome charting
ALTER TABLE public.candles
ADD COLUMN ref_outcome_key TEXT DEFAULT 'YES';

-- 14. Create trigger for positions updated_at
CREATE TRIGGER update_positions_updated_at
BEFORE UPDATE ON public.positions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();