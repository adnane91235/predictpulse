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

    // Verify user is authenticated and has MOD, ADMIN or OWNER role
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

    if (userError || !userData || !['MOD', 'ADMIN', 'OWNER'].includes(userData.role)) {
      return new Response(JSON.stringify({ error: 'Forbidden - Moderator access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    const method = req.method;
    const disputeId = url.searchParams.get('id');
    const action = url.searchParams.get('action');

    // GET - List disputes
    if (method === 'GET' && !disputeId) {
      const status = url.searchParams.get('status');
      
      let query = supabase
        .from('disputes')
        .select(`
          *,
          market:markets(id, title),
          user:users(id, username)
        `)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data: disputes, error } = await query;

      if (error) throw error;

      return new Response(JSON.stringify({ disputes }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET - Get single dispute
    if (method === 'GET' && disputeId) {
      const { data: dispute, error } = await supabase
        .from('disputes')
        .select(`
          *,
          market:markets(id, title, status),
          user:users(id, username)
        `)
        .eq('id', disputeId)
        .single();

      if (error) throw error;

      return new Response(JSON.stringify({ dispute }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST - Update dispute (triage or resolve)
    if (method === 'POST' && disputeId && action) {
      const body = await req.json();

      if (action === 'triage') {
        const { notes } = body;
        const { data: dispute, error } = await supabase
          .from('disputes')
          .update({ 
            status: 'under_review',
            notes: notes || null,
          })
          .eq('id', disputeId)
          .select()
          .single();

        if (error) throw error;

        return new Response(JSON.stringify({ dispute }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (action === 'resolve') {
        const { outcome, notes } = body;
        const { data: dispute, error } = await supabase
          .from('disputes')
          .update({ 
            status: outcome || 'resolved',
            notes: notes || null,
          })
          .eq('id', disputeId)
          .select()
          .single();

        if (error) throw error;

        return new Response(JSON.stringify({ dispute }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(JSON.stringify({ error: 'Invalid request' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in admin-disputes function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
