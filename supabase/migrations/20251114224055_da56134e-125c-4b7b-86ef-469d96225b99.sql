-- Fix security: Set search_path for the format_outcome_label function
DROP FUNCTION IF EXISTS public.format_outcome_label(TEXT, TEXT, JSONB);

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
$$ LANGUAGE plpgsql IMMUTABLE SECURITY DEFINER SET search_path = public;