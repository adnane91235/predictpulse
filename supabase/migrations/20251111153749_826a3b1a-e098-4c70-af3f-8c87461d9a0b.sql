-- Add sort_order column to track Polymarket's original listing order
ALTER TABLE public.markets 
ADD COLUMN polymarket_order INTEGER DEFAULT 9999;