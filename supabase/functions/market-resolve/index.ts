import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get admin user from JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { marketId, resolution } = await req.json();

    // Validate inputs
    if (!marketId || !resolution) {
      return new Response(
        JSON.stringify({ error: 'marketId and resolution are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (resolution !== 'YES' && resolution !== 'NO') {
      return new Response(
        JSON.stringify({ error: 'resolution must be YES or NO' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Resolving market ${marketId} to ${resolution}`);

    // Fetch market
    const { data: market, error: marketError } = await supabase
      .from('markets')
      .select('*')
      .eq('id', marketId)
      .single();

    if (marketError || !market) {
      return new Response(
        JSON.stringify({ error: 'Market not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (market.status !== 'open') {
      return new Response(
        JSON.stringify({ error: 'Market is not open' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch all positions for this market
    const { data: positions, error: positionsError } = await supabase
      .from('positions')
      .select('*')
      .eq('market_id', marketId);

    if (positionsError) {
      console.error('Error fetching positions:', positionsError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch positions' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${positions?.length || 0} positions to process`);

    // Calculate payouts for each position
    const PLATFORM_COMMISSION = 0.18; // 18%
    const PAYOUT_PER_SHARE = 1.0 - PLATFORM_COMMISSION; // $0.82 per winning share

    let totalPaidOut = 0;
    let winnersCount = 0;

    // Process each position
    for (const position of positions || []) {
      const winningShares = resolution === 'YES' ? parseFloat(position.yes_shares) : parseFloat(position.no_shares);
      
      if (winningShares > 0) {
        const payout = winningShares * PAYOUT_PER_SHARE;
        
        // Update user balance
        const { error: updateError } = await supabase.rpc('increment_user_balance', {
          user_id_param: position.user_id,
          amount: payout
        });

        if (updateError) {
          console.error(`Error updating balance for user ${position.user_id}:`, updateError);
          // If RPC doesn't exist, use direct update
          const { data: user } = await supabase
            .from('users')
            .select('balance_usd')
            .eq('id', position.user_id)
            .single();

          if (user) {
            await supabase
              .from('users')
              .update({ balance_usd: parseFloat(user.balance_usd) + payout })
              .eq('id', position.user_id);
          }
        }

        totalPaidOut += payout;
        winnersCount++;
        
        console.log(`Paid ${payout} to user ${position.user_id} for ${winningShares} winning shares`);
      }
    }

    // Update market status and resolution
    const { error: updateMarketError } = await supabase
      .from('markets')
      .update({ 
        status: 'resolved',
        resolution: resolution
      })
      .eq('id', marketId);

    if (updateMarketError) {
      console.error('Error updating market:', updateMarketError);
      return new Response(
        JSON.stringify({ error: 'Failed to update market' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const platformCommission = totalPaidOut * (PLATFORM_COMMISSION / (1 - PLATFORM_COMMISSION));

    // Log to audit_logs
    await supabase.from('audit_logs').insert({
      action: 'RESOLVE_MARKET',
      entity_type: 'market',
      entity_id: marketId,
      admin_user_id: user.id,
      after_json: {
        resolution,
        totalPaidOut,
        winnersCount,
        platformCommission,
        marketTitle: market.title
      }
    });

    console.log(`Market resolved successfully. Paid out ${totalPaidOut} to ${winnersCount} winners`);

    return new Response(
      JSON.stringify({
        success: true,
        marketId,
        resolution,
        totalPaidOut,
        winnersCount,
        platformCommission
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error resolving market:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});