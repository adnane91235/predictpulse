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

    // Verify user is authenticated and has MOD, ADMIN, or OWNER role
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
      return new Response(JSON.stringify({ error: 'Forbidden - Staff access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse request body
    const { title, description, category, endsAt, outcomes, liquidityParam } = await req.json();

    // Validate required fields
    if (!title || !description || !category || !endsAt || !outcomes || outcomes.length < 2) {
      return new Response(JSON.stringify({ 
        error: 'Missing required fields. Need title, description, category, endsAt, and at least 2 outcomes' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 100);

    // Check if slug already exists
    const { data: existingMarket } = await supabase
      .from('markets')
      .select('id')
      .eq('slug', slug)
      .single();

    const finalSlug = existingMarket ? `${slug}-${Date.now()}` : slug;

    // Create service role client for inserting
    const serviceSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Create market
    const { data: market, error: marketError } = await serviceSupabase
      .from('markets')
      .insert({
        title,
        description,
        slug: finalSlug,
        category,
        ends_at: endsAt,
        status: 'open',
        b: liquidityParam || 500,
        metadata: {}
      })
      .select()
      .single();

    if (marketError) {
      console.error('Error creating market:', marketError);
      return new Response(JSON.stringify({ error: 'Failed to create market' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create outcomes
    const outcomeInserts = outcomes.map((outcome: any) => ({
      market_id: market.id,
      key: outcome.key,
      label: outcome.label,
      shares: 0,
      color: outcome.color || null
    }));

    const { error: outcomesError } = await serviceSupabase
      .from('outcomes')
      .insert(outcomeInserts);

    if (outcomesError) {
      console.error('Error creating outcomes:', outcomesError);
      // Rollback market creation
      await serviceSupabase.from('markets').delete().eq('id', market.id);
      return new Response(JSON.stringify({ error: 'Failed to create outcomes' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create audit log
    await serviceSupabase.from('audit_logs').insert({
      admin_user_id: user.id,
      action: 'CREATE_MARKET',
      entity_type: 'market',
      entity_id: market.id,
      after_json: { 
        market_id: market.id, 
        title, 
        category, 
        ends_at: endsAt,
        outcomes_count: outcomes.length 
      }
    });

    console.log(`Market ${market.id} created by admin ${user.id}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        market,
        message: `Market "${title}" has been created successfully` 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in admin-create-market function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
