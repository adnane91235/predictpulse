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

    // Parse custom JWT from Authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('Missing authorization header');
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('Token received:', token.substring(0, 20) + '...');
    
    // Decode custom JWT (base64)
    let payload;
    try {
      // Our custom JWT format: base64(header).base64(payload).signature
      const parts = token.split('.');
      console.log('Token parts:', parts.length);
      
      if (parts.length >= 2) {
        const payloadStr = atob(parts[1]);
        console.log('Decoded payload string:', payloadStr);
        payload = JSON.parse(payloadStr);
      } else {
        // Fallback: try decoding the whole token
        const payloadStr = atob(token);
        console.log('Decoded token string:', payloadStr);
        payload = JSON.parse(payloadStr);
      }
      
      console.log('Parsed payload:', JSON.stringify(payload));
    } catch (e) {
      console.error('Token decode error:', e);
      return new Response(
        JSON.stringify({ error: 'Invalid token format', details: String(e) }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = payload.sub;
    const sessionId = payload.jti;
    
    console.log('Looking up session:', { userId, sessionId });

    if (!userId || !sessionId) {
      console.error('Missing userId or sessionId in token');
      return new Response(
        JSON.stringify({ error: 'Invalid token payload' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify session exists and is valid
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('jwt_id', sessionId)
      .eq('user_id', userId)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    console.log('Session lookup result:', { session, sessionError });

    if (sessionError) {
      console.error('Session lookup error:', sessionError);
      return new Response(
        JSON.stringify({ error: 'Session lookup failed', details: sessionError.message }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!session) {
      console.error('Session not found or expired');
      return new Response(
        JSON.stringify({ error: 'Invalid or expired session' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const user = { id: userId };
    console.log('Authentication successful for user:', userId);

    // Fetch user positions
    const { data: positions, error: positionsError } = await supabase
      .from('positions')
      .select(`
        market_id,
        yes_shares,
        no_shares,
        markets (
          title,
          category,
          ends_at,
          status
        )
      `)
      .eq('user_id', user.id);

    if (positionsError) {
      console.error('Error fetching positions:', positionsError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch positions' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Calculate MTM and unrealized PnL for each position
    const enrichedPositions = await Promise.all(
      (positions || []).map(async (pos: any) => {
        const { market_id, yes_shares, no_shares, markets } = pos;
        
        // Get current market price from outcomes
        const { data: outcomes } = await supabase
          .from('outcomes')
          .select('key, shares')
          .eq('market_id', market_id);

        // Calculate LMSR prices
        const b = 500;
        const yesShares = outcomes?.find((o: any) => o.key === 'YES')?.shares || 0;
        const noShares = outcomes?.find((o: any) => o.key === 'NO')?.shares || 0;
        
        const yesPrice = Math.exp(yesShares / b) / (Math.exp(yesShares / b) + Math.exp(noShares / b));
        const noPrice = 1 - yesPrice;

        // MTM = current value of positions
        const mtmUsd = (yes_shares * yesPrice) + (no_shares * noPrice);

        // Get total cost basis from trades
        const { data: trades } = await supabase
          .from('trades')
          .select('cost_usd')
          .eq('user_id', user.id)
          .eq('market_id', market_id);

        const totalCost = trades?.reduce((sum: number, t: any) => sum + Number(t.cost_usd), 0) || 0;
        const unrealizedPnlUsd = mtmUsd - totalCost;

        return {
          marketId: market_id,
          yesShares: Number(yes_shares),
          noShares: Number(no_shares),
          mtmUsd,
          unrealizedPnlUsd,
          market: markets,
        };
      })
    );

    return new Response(
      JSON.stringify(enrichedPositions),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in portfolio function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
