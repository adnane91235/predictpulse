-- Add role enum and admin infrastructure tables

-- Create role enum
CREATE TYPE public.app_role AS ENUM ('USER', 'MOD', 'ADMIN', 'OWNER');

-- Add role to users table
ALTER TABLE public.users ADD COLUMN role public.app_role NOT NULL DEFAULT 'USER';

-- Create audit logs table
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  before_json JSONB,
  after_json JSONB,
  ip TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bans table
CREATE TABLE public.bans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES public.users(id),
  expires_at TIMESTAMP WITH TIME ZONE,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, active)
);

-- Create feature flags table
CREATE TABLE public.feature_flags (
  key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT false,
  config JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create admin notes table
CREATE TABLE public.admin_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  note TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add scope to sessions table for admin sessions
ALTER TABLE public.sessions ADD COLUMN scope TEXT DEFAULT 'user';

-- Enable RLS on new tables
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notes ENABLE ROW LEVEL SECURITY;

-- RLS policies for audit_logs (admin only)
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid()
      AND role IN ('ADMIN', 'OWNER')
    )
  );

CREATE POLICY "System can insert audit logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (true);

-- RLS policies for bans (admins and mods can view)
CREATE POLICY "Staff can view bans"
  ON public.bans FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid()
      AND role IN ('MOD', 'ADMIN', 'OWNER')
    )
  );

CREATE POLICY "Staff can manage bans"
  ON public.bans FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid()
      AND role IN ('MOD', 'ADMIN', 'OWNER')
    )
  );

-- RLS policies for feature_flags (everyone can read, admins can modify)
CREATE POLICY "Anyone can view feature flags"
  ON public.feature_flags FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage feature flags"
  ON public.feature_flags FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid()
      AND role IN ('ADMIN', 'OWNER')
    )
  );

-- RLS policies for admin_notes
CREATE POLICY "Staff can view admin notes"
  ON public.admin_notes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid()
      AND role IN ('MOD', 'ADMIN', 'OWNER')
    )
  );

CREATE POLICY "Staff can create admin notes"
  ON public.admin_notes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid()
      AND role IN ('MOD', 'ADMIN', 'OWNER')
    )
  );

-- Create indexes for performance
CREATE INDEX idx_audit_logs_admin_user ON public.audit_logs(admin_user_id);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX idx_bans_user_id ON public.bans(user_id);
CREATE INDEX idx_bans_active ON public.bans(active) WHERE active = true;
CREATE INDEX idx_admin_notes_entity ON public.admin_notes(entity_type, entity_id);

-- Function to check if user has role
CREATE OR REPLACE FUNCTION public.has_role(user_id UUID, required_role TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role FROM users WHERE id = user_id;
  
  CASE required_role
    WHEN 'OWNER' THEN RETURN user_role = 'OWNER';
    WHEN 'ADMIN' THEN RETURN user_role IN ('ADMIN', 'OWNER');
    WHEN 'MOD' THEN RETURN user_role IN ('MOD', 'ADMIN', 'OWNER');
    WHEN 'ANALYST' THEN RETURN user_role IN ('ANALYST', 'MOD', 'ADMIN', 'OWNER');
    ELSE RETURN false;
  END CASE;
END;
$$;

-- Function to check if user is banned
CREATE OR REPLACE FUNCTION public.is_user_banned(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM bans
    WHERE bans.user_id = user_id
    AND active = true
    AND (expires_at IS NULL OR expires_at > now())
  );
END;
$$;

-- Trigger to update feature_flags updated_at
CREATE TRIGGER update_feature_flags_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();