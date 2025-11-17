-- CMS banners table
CREATE TABLE IF NOT EXISTS public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  start_at TIMESTAMP WITH TIME ZONE NOT NULL,
  end_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- System settings (key-value)
CREATE TABLE IF NOT EXISTS public.system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Disputes table
CREATE TABLE IF NOT EXISTS public.disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID NOT NULL REFERENCES public.markets(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reason TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Balance adjustments table
CREATE TABLE IF NOT EXISTS public.balance_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount_usd NUMERIC(18,2) NOT NULL,
  reason TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  approved_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.balance_adjustments ENABLE ROW LEVEL SECURITY;

-- Banners policies (admins can manage, public can view active)
CREATE POLICY "Anyone can view active banners"
  ON public.banners FOR SELECT
  USING (is_active = true AND start_at <= NOW() AND end_at >= NOW());

CREATE POLICY "Admins can manage banners"
  ON public.banners FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- System settings policies (admins only)
CREATE POLICY "Admins can view settings"
  ON public.system_settings FOR SELECT
  USING (has_role(auth.uid(), 'ADMIN'));

CREATE POLICY "Admins can manage settings"
  ON public.system_settings FOR ALL
  USING (has_role(auth.uid(), 'ADMIN'));

-- Disputes policies
CREATE POLICY "Users can view own disputes"
  ON public.disputes FOR SELECT
  USING (user_id = auth.uid() OR has_role(auth.uid(), 'MOD'));

CREATE POLICY "Users can create disputes"
  ON public.disputes FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Staff can manage disputes"
  ON public.disputes FOR ALL
  USING (has_role(auth.uid(), 'MOD'));

-- Balance adjustments policies
CREATE POLICY "Admins can view adjustments"
  ON public.balance_adjustments FOR SELECT
  USING (has_role(auth.uid(), 'ADMIN'));

CREATE POLICY "Admins can create adjustments"
  ON public.balance_adjustments FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'ADMIN'));

CREATE POLICY "Owners can approve adjustments"
  ON public.balance_adjustments FOR UPDATE
  USING (has_role(auth.uid(), 'OWNER'));

-- Indices
CREATE INDEX idx_banners_active ON public.banners(is_active, start_at, end_at);
CREATE INDEX idx_disputes_market ON public.disputes(market_id);
CREATE INDEX idx_disputes_status ON public.disputes(status);
CREATE INDEX idx_balance_adjustments_user ON public.balance_adjustments(user_id);
CREATE INDEX idx_balance_adjustments_status ON public.balance_adjustments(status);

-- Trigger for updated_at
CREATE TRIGGER update_banners_updated_at
  BEFORE UPDATE ON public.banners
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_disputes_updated_at
  BEFORE UPDATE ON public.disputes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at
  BEFORE UPDATE ON public.system_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();