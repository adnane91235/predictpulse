-- Add foreign key constraint between positions and markets
ALTER TABLE positions 
ADD CONSTRAINT positions_market_id_fkey 
FOREIGN KEY (market_id) 
REFERENCES markets(id) 
ON DELETE CASCADE;