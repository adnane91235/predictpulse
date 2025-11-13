-- Create function to increment user balance
CREATE OR REPLACE FUNCTION increment_user_balance(user_id_param UUID, amount NUMERIC)
RETURNS void AS $$
BEGIN
  UPDATE users 
  SET balance_usd = balance_usd + amount 
  WHERE id = user_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;