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
        id,
        market_id,
        outcome_key,
        shares,
        markets (
          id,
          title,
          category,
          ends_at,
          status,
          b
        )
      `)
      .eq('user_id', user.id);

    if (positionsError) {
      console.error('Error fetching positions:', positionsError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch positions', details: positionsError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Calculate MTM and unrealized PnL for each position
    const enrichedPositions = await Promise.all(
      (positions || []).map(async (pos: any) => {
        const { market_id, outcome_key, shares, markets } = pos;
        
        // Get current market outcomes to calculate price
        const { data: outcomes } = await supabase
          .from('outcomes')
          .select('key, shares')
          .eq('market_id', market_id);

        if (!outcomes || outcomes.length === 0) {
          console.error('No outcomes found for market:', market_id);
          return null;
        }

        // Calculate LMSR price for this position's outcome
        const b = markets?.b || 500;
        const totalExp = outcomes.reduce((sum: number, o: any) => {
          return sum + Math.exp(Number(o.shares) / b);
        }, 0);
        
        const outcomeShares = outcomes.find((o: any) => o.key === outcome_key)?.shares || 0;
        const price = Math.exp(Number(outcomeShares) / b) / totalExp;

        // MTM = current value of position
        const mtmUsd = Number(shares) * price;

        // Get cost basis from trades for this specific position
        const { data: trades } = await supabase
          .from('trades')
          .select('cost_usd, side')
          .eq('user_id', user.id)
          .eq('market_id', market_id)
          .eq('outcome_key', outcome_key);

        const totalCost = trades?.reduce((sum: number, t: any) => {
          return sum + (t.side === 'BUY' ? Number(t.cost_usd) : -Number(t.cost_usd));
        }, 0) || 0;
        
        const unrealizedPnlUsd = mtmUsd - totalCost;

        return {
          marketId: market_id,
          outcomeKey: outcome_key,
          shares: Number(shares),
          mtmUsd,
          unrealizedPnlUsd,
          market: markets,
        };
      })
    );

    // Filter out any null positions
    const validPositions = enrichedPositions.filter(p => p !== null);

    return new Response(
      JSON.stringify(validPositions),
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
