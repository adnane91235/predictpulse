-- Add indexes to optimize markets query performance
CREATE INDEX IF NOT EXISTS idx_markets_status_created_at ON markets(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_markets_category_status ON markets(category, status);
CREATE INDEX IF NOT EXISTS idx_outcomes_market_id ON outcomes(market_id);

COMMENT ON INDEX idx_markets_status_created_at IS 'Optimize filtering by status and sorting by created_at';
COMMENT ON INDEX idx_markets_category_status IS 'Optimize filtering by category and status';
COMMENT ON INDEX idx_outcomes_market_id IS 'Optimize joining outcomes with markets';