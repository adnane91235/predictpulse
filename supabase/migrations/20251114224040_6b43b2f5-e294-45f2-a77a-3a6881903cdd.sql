-- Add parameterization fields to markets table
ALTER TABLE public.markets
ADD COLUMN dimension_key TEXT,
ADD COLUMN metadata JSONB DEFAULT '{}'::jsonb;

-- Update canonical_params to be more flexible
COMMENT ON COLUMN public.markets.canonical_topic IS 'Base question identifier (e.g., btc_updown_intraday, super_bowl_winner_2026)';
COMMENT ON COLUMN public.markets.canonical_params IS 'Fixed parameters that dont vary across outcomes (e.g., {"asset":"BTC","tz":"ET"})';
COMMENT ON COLUMN public.markets.dimension_key IS 'What varies across outcomes: dateSlot, team, threshold, etc.';
COMMENT ON COLUMN public.markets.metadata IS 'Additional market metadata and display hints';

-- Create index for better lookup performance
CREATE INDEX idx_markets_dimension ON public.markets(dimension_key) WHERE dimension_key IS NOT NULL;

-- Function to generate outcome label from key
CREATE OR REPLACE FUNCTION public.format_outcome_label(
  dimension_key TEXT,
  outcome_key TEXT,
  market_metadata JSONB
) RETURNS TEXT AS $$
BEGIN
  CASE dimension_key
    WHEN 'dateSlot' THEN
      -- Format: "Nov 12, 11:45–12:00 ET"
      RETURN to_char(outcome_key::timestamptz, 'Mon DD, HH24:MI') || '–' || 
             to_char((outcome_key::timestamptz + interval '15 minutes'), 'HH24:MI') || 
             ' ' || COALESCE(market_metadata->>'tz', 'UTC');
    WHEN 'team' THEN
      -- Return team name or code
      RETURN outcome_key;
    WHEN 'threshold' THEN
      -- Format: "≥ $120k"
      RETURN outcome_key;
    ELSE
      RETURN outcome_key;
  END CASE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;