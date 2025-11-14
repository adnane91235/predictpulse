import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if user has MOD, ADMIN, or OWNER role
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userError || !userData || !['MOD', 'ADMIN', 'OWNER'].includes(userData.role)) {
      return new Response(JSON.stringify({ error: 'Forbidden - Staff access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse request body
    const { userId, reason, expiresAt } = await req.json();

    if (!userId || !reason) {
      return new Response(JSON.stringify({ error: 'userId and reason are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get target user to check if they can be banned
    const { data: targetUser, error: targetError } = await supabase
      .from('users')
      .select('role, username')
      .eq('id', userId)
      .single();

    if (targetError || !targetUser) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Prevent banning higher or equal role (unless you're OWNER)
    const roleHierarchy: Record<string, number> = { USER: 0, MOD: 1, ADMIN: 2, OWNER: 3 };
    const targetRoleLevel = roleHierarchy[targetUser.role] || 0;
    const adminRoleLevel = roleHierarchy[userData.role] || 0;
    if (targetRoleLevel >= adminRoleLevel && userData.role !== 'OWNER') {
      return new Response(JSON.stringify({ error: 'Cannot ban users with equal or higher role' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create service role client for ban insertion
    const serviceSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Create ban record
    const { data: ban, error: banError } = await serviceSupabase
      .from('bans')
      .insert({
        user_id: userId,
        created_by: user.id,
        reason,
        expires_at: expiresAt || null,
        active: true
      })
      .select()
      .single();

    if (banError) {
      console.error('Error creating ban:', banError);
      return new Response(JSON.stringify({ error: 'Failed to ban user' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create audit log
    await serviceSupabase.from('audit_logs').insert({
      admin_user_id: user.id,
      action: 'BAN_USER',
      entity_type: 'user',
      entity_id: userId,
      after_json: { ban_id: ban.id, reason, expires_at: expiresAt }
    });

    console.log(`User ${userId} banned by admin ${user.id}. Reason: ${reason}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        ban,
        message: `User ${targetUser.username} has been banned` 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in admin-ban-user function:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
