-- Enable realtime for trades table
ALTER TABLE trades REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE trades;

-- Enable realtime for users table
ALTER TABLE users REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE users;

-- Enable realtime for markets table
ALTER TABLE markets REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE markets;

-- Enable realtime for positions table
ALTER TABLE positions REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE positions;