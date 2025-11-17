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

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userError || !userData) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    const method = req.method;
    const adjustmentId = url.searchParams.get('id');
    const action = url.searchParams.get('action');

    // GET - List adjustments (ADMIN+ only)
    if (method === 'GET' && !adjustmentId) {
      if (!['ADMIN', 'OWNER'].includes(userData.role)) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const status = url.searchParams.get('status');
      
      let query = supabase
        .from('balance_adjustments')
        .select(`
          *,
          user:users!balance_adjustments_user_id_fkey(id, username),
          creator:users!balance_adjustments_created_by_fkey(id, username),
          approver:users!balance_adjustments_approved_by_fkey(id, username)
        `)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data: adjustments, error } = await query;

      if (error) throw error;

      return new Response(JSON.stringify({ adjustments }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST - Create adjustment (ADMIN+ only)
    if (method === 'POST' && !adjustmentId) {
      if (!['ADMIN', 'OWNER'].includes(userData.role)) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const body = await req.json();
      const { user_id, amount_usd, reason } = body;

      if (!user_id || amount_usd === undefined || !reason) {
        return new Response(JSON.stringify({ error: 'Missing required fields' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: adjustment, error } = await supabase
        .from('balance_adjustments')
        .insert({
          user_id,
          amount_usd,
          reason,
          created_by: user.id,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      return new Response(JSON.stringify({ adjustment }), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST - Approve adjustment (OWNER only)
    if (method === 'POST' && adjustmentId && action === 'approve') {
      if (userData.role !== 'OWNER') {
        return new Response(JSON.stringify({ error: 'Forbidden - Owner access required' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Get adjustment details
      const { data: adjustment, error: fetchError } = await supabase
        .from('balance_adjustments')
        .select('*')
        .eq('id', adjustmentId)
        .single();

      if (fetchError) throw fetchError;

      if (adjustment.status !== 'pending') {
        return new Response(JSON.stringify({ error: 'Adjustment already processed' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Update user balance using admin client
      const { error: balanceError } = await supabaseAdmin
        .rpc('increment_user_balance', {
          user_id_param: adjustment.user_id,
          amount: adjustment.amount_usd,
        });

      if (balanceError) throw balanceError;

      // Update adjustment status
      const { data: updatedAdjustment, error: updateError } = await supabase
        .from('balance_adjustments')
        .update({
          status: 'approved',
          approved_by: user.id,
        })
        .eq('id', adjustmentId)
        .select()
        .single();

      if (updateError) throw updateError;

      return new Response(JSON.stringify({ adjustment: updatedAdjustment }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST - Reject adjustment (OWNER only)
    if (method === 'POST' && adjustmentId && action === 'reject') {
      if (userData.role !== 'OWNER') {
        return new Response(JSON.stringify({ error: 'Forbidden - Owner access required' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: adjustment, error } = await supabase
        .from('balance_adjustments')
        .update({
          status: 'rejected',
          approved_by: user.id,
        })
        .eq('id', adjustmentId)
        .select()
        .single();

      if (error) throw error;

      return new Response(JSON.stringify({ adjustment }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid request' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in admin-balance-adjustments function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
