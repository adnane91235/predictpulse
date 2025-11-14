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

    // Check if user has ADMIN or OWNER role (only ADMIN+ can adjust balances)
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userError || !userData || !['ADMIN', 'OWNER'].includes(userData.role)) {
      return new Response(JSON.stringify({ error: 'Forbidden - Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse request body
    const { userId, amount, reason } = await req.json();

    if (!userId || amount === undefined || !reason) {
      return new Response(JSON.stringify({ error: 'userId, amount, and reason are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (typeof amount !== 'number') {
      return new Response(JSON.stringify({ error: 'amount must be a number' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create service role client
    const serviceSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get current user balance
    const { data: targetUser, error: targetError } = await serviceSupabase
      .from('users')
      .select('balance_usd, username')
      .eq('id', userId)
      .single();

    if (targetError || !targetUser) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const oldBalance = targetUser.balance_usd;
    const newBalance = Number(oldBalance) + Number(amount);

    if (newBalance < 0) {
      return new Response(JSON.stringify({ error: 'Balance cannot be negative' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Update balance
    const { error: updateError } = await serviceSupabase
      .from('users')
      .update({ balance_usd: newBalance })
      .eq('id', userId);

    if (updateError) {
      console.error('Error adjusting balance:', updateError);
      return new Response(JSON.stringify({ error: 'Failed to adjust balance' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create audit log
    await serviceSupabase.from('audit_logs').insert({
      admin_user_id: user.id,
      action: 'ADJUST_BALANCE',
      entity_type: 'user',
      entity_id: userId,
      before_json: { balance_usd: oldBalance },
      after_json: { balance_usd: newBalance, amount, reason }
    });

    console.log(`User ${userId} balance adjusted by ${amount} (${oldBalance} -> ${newBalance}) by admin ${user.id}`);

    return new Response(
      JSON.stringify({ 
        success: true,
        oldBalance,
        newBalance,
        message: `${targetUser.username}'s balance adjusted by $${amount}` 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in admin-adjust-balance function:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
