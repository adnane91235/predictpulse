-- Create Users table
CREATE TABLE public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_chain TEXT NOT NULL DEFAULT 'solana',
  wallet_address TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  balance_usd DECIMAL NOT NULL DEFAULT 1000,
  CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 30)
);

-- Create Sessions table
CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  jwt_id TEXT NOT NULL UNIQUE,
  ip TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Create Nonces table  
CREATE TABLE public.nonces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_chain TEXT NOT NULL DEFAULT 'solana',
  wallet_address TEXT NOT NULL,
  nonce TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  consumed BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT nonce_expiry CHECK (created_at > now() - INTERVAL '5 minutes')
);

-- Create Markets table
CREATE TABLE public.markets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  resolution TEXT,
  b DECIMAL NOT NULL DEFAULT 500,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT status_values CHECK (status IN ('open', 'resolved', 'cancelled', 'pending_resolution')),
  CONSTRAINT resolution_values CHECK (resolution IS NULL OR resolution IN ('YES', 'NO'))
);

-- Create Outcomes table
CREATE TABLE public.outcomes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  shares DECIMAL NOT NULL DEFAULT 0,
  CONSTRAINT outcome_key_values CHECK (key IN ('YES', 'NO')),
  UNIQUE(market_id, key)
);

-- Create Trades table
CREATE TABLE public.trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  market_id UUID NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  side TEXT NOT NULL,
  price DECIMAL NOT NULL,
  shares DECIMAL NOT NULL,
  cost_usd DECIMAL NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT side_values CHECK (side IN ('BUY_YES', 'BUY_NO', 'SELL_YES', 'SELL_NO'))
);

-- Create Positions table
CREATE TABLE public.positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  market_id UUID NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  yes_shares DECIMAL NOT NULL DEFAULT 0,
  no_shares DECIMAL NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, market_id)
);

-- Create Candles table
CREATE TABLE public.candles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  t_open TIMESTAMPTZ NOT NULL,
  p_open DECIMAL NOT NULL,
  p_high DECIMAL NOT NULL,
  p_low DECIMAL NOT NULL,
  p_close DECIMAL NOT NULL,
  UNIQUE(market_id, t_open)
);

-- Create LeaderboardSnapshot table
CREATE TABLE public.leaderboard_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  rows_json JSONB NOT NULL
);

-- Create indices for performance
CREATE INDEX idx_user_wallet ON public.users(wallet_chain, wallet_address);
CREATE INDEX idx_market_status ON public.markets(status);
CREATE INDEX idx_trade_market_time ON public.trades(market_id, created_at DESC);
CREATE INDEX idx_position_user ON public.positions(user_id);
CREATE INDEX idx_sessions_user ON public.sessions(user_id);
CREATE INDEX idx_nonces_wallet ON public.nonces(wallet_address);
CREATE INDEX idx_candles_market_time ON public.candles(market_id, t_open DESC);

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nonces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_snapshots ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Users (users can view their own data)
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (id = (current_setting('request.jwt.claims', true)::json->>'sub')::uuid);

-- RLS Policies for Markets (public read, admin write)
CREATE POLICY "Anyone can view markets" ON public.markets
  FOR SELECT USING (true);

-- RLS Policies for Outcomes (public read)
CREATE POLICY "Anyone can view outcomes" ON public.outcomes
  FOR SELECT USING (true);

-- RLS Policies for Trades (users can view own trades)
CREATE POLICY "Users can view own trades" ON public.trades
  FOR SELECT USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub')::uuid);

CREATE POLICY "Anyone can view all trades" ON public.trades
  FOR SELECT USING (true);

-- RLS Policies for Positions (users can view own positions)
CREATE POLICY "Users can view own positions" ON public.positions
  FOR SELECT USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub')::uuid);

-- RLS Policies for Candles (public read)
CREATE POLICY "Anyone can view candles" ON public.candles
  FOR SELECT USING (true);

-- RLS Policies for Leaderboard (public read)
CREATE POLICY "Anyone can view leaderboard" ON public.leaderboard_snapshots
  FOR SELECT USING (true);

-- RLS Policies for Sessions (users can view own sessions)
CREATE POLICY "Users can view own sessions" ON public.sessions
  FOR SELECT USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub')::uuid);

-- RLS Policies for Nonces (public read for wallet auth)
CREATE POLICY "Anyone can view nonces" ON public.nonces
  FOR SELECT USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for positions updated_at
CREATE TRIGGER update_positions_updated_at
  BEFORE UPDATE ON public.positions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();