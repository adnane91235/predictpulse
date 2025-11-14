import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { lmsrPrices, quoteBuy, quoteSell } from "../_shared/lmsrMulti.ts";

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
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { marketId, outcomeKey, side, shares } = await req.json();

    if (!marketId || !outcomeKey || !side || !shares || shares <= 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!['BUY', 'SELL'].includes(side)) {
      return new Response(
        JSON.stringify({ error: 'Invalid side' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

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
        JSON.stringify({ error: 'Market is not open for trading' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch outcomes
    const { data: outcomes, error: outcomesError } = await supabase
      .from('outcomes')
      .select('*')
      .eq('market_id', marketId)
      .order('key');

    if (outcomesError || !outcomes || outcomes.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid market outcomes' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const outcomeIndex = outcomes.findIndex(o => o.key === outcomeKey);
    if (outcomeIndex === -1) {
      return new Response(
        JSON.stringify({ error: 'Outcome not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const q = outcomes.map(o => parseFloat(o.shares));
    const b = parseFloat(market.b);

    let result;
    if (side === 'BUY') {
      result = quoteBuy(b, q, outcomeIndex, shares);
      return new Response(
        JSON.stringify({
          price: result.pricesAfter[outcomeIndex],
          costUsd: result.cost,
          pricesAfter: result.pricesAfter,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      result = quoteSell(b, q, outcomeIndex, shares);
      return new Response(
        JSON.stringify({
          price: result.pricesAfter[outcomeIndex],
          refundUsd: result.refund,
          pricesAfter: result.pricesAfter,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error('Error in trade-quote:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});