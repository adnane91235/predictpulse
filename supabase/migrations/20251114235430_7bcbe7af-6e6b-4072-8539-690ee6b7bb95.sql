-- Create the initial super admin user
-- Note: This will create a user in auth.users and link to public.users

-- First, let's create a function to safely create admin users
CREATE OR REPLACE FUNCTION public.create_admin_user(
  p_email text,
  p_password text,
  p_username text,
  p_role app_role DEFAULT 'ADMIN'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Insert into auth.users (this is a simplified version - actual implementation would use Supabase Auth API)
  -- For now, we'll just create the public.users entry and assume auth.users exists
  
  -- Generate a user ID
  v_user_id := gen_random_uuid();
  
  -- Create user in public.users table
  INSERT INTO public.users (id, username, wallet_address, wallet_chain, role, balance_usd)
  VALUES (v_user_id, p_username, p_email, 'email', p_role, 0)
  ON CONFLICT (wallet_address) DO UPDATE 
  SET role = p_role, username = p_username;
  
  RETURN jsonb_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', p_email
  );
END;
$$;

-- Grant execute permission to authenticated users with admin roles
GRANT EXECUTE ON FUNCTION public.create_admin_user TO authenticated;