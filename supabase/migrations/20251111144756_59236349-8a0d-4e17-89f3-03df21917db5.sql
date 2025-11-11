-- Add unique constraint to markets table to prevent duplicate slugs
CREATE UNIQUE INDEX IF NOT EXISTS markets_slug_unique ON markets(slug);

-- Add comment explaining the constraint
COMMENT ON INDEX markets_slug_unique IS 'Ensures each market has a unique slug to prevent duplicates';