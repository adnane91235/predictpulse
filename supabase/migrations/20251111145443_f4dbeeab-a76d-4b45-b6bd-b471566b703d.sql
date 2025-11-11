-- Add thumbnail_url column to markets table
ALTER TABLE markets ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_markets_thumbnail_url ON markets(thumbnail_url) WHERE thumbnail_url IS NOT NULL;

COMMENT ON COLUMN markets.thumbnail_url IS 'AI-generated thumbnail image URL or base64 data';