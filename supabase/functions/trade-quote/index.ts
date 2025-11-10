import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// LMSR pricing functions
function lmsrCost(b: number, qYes: number, qNo: number): number {
  return b * Math.log(Math.exp(qYes / b) + Math.exp(qNo / b));
}

function lmsrPriceYes(b: number, qYes: number, qNo: number): number {
  const eY = Math.exp(qYes / b);
  const eN = Math.exp(qNo / b);
  return eY / (eY + eN);
}

function quoteBuy(
  b: number,
  qYes: number,
  qNo: number,
  side: string,
  shares: number
): { cost: number; pYes: number; pNo: number } {
  let newQYes = qYes;
  let newQNo = qNo;

  if (side === 'BUY_YES') {
    newQYes += shares;
  } else if (side === 'BUY_NO') {
    newQNo += shares;
  }

  const before = lmsrCost(b, qYes, qNo);
  const after = lmsrCost(b, newQYes, newQNo);
  const cost = after - before;
  const pYes = lmsrPriceYes(b, newQYes, newQNo);

  return { cost, pYes, pNo: 1 - pYes };
}

function quoteSell(
  b: number,
  qYes: number,
  qNo: number,
  side: string,
  shares: number
): { refund: number; pYes: number; pNo: number } {
  let newQYes = qYes;
  let newQNo = qNo;

  if (side === 'SELL_YES') {
    newQYes -= shares;
  } else if (side === 'SELL_NO') {
    newQNo -= shares;
  }

  const before = lmsrCost(b, qYes, qNo);
  const after = lmsrCost(b, newQYes, newQNo);
  const refund = before - after;
  const pYes = lmsrPriceYes(b, newQYes, newQNo);

  return { refund, pYes, pNo: 1 - pYes };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { marketId, side, shares } = await req.json();

    if (!marketId || !side || !shares || shares <= 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!['BUY_YES', 'BUY_NO', 'SELL_YES', 'SELL_NO'].includes(side)) {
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
      .eq('market_id', marketId);

    if (outcomesError || !outcomes || outcomes.length !== 2) {
      return new Response(
        JSON.stringify({ error: 'Invalid market outcomes' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const yesOutcome = outcomes.find(o => o.key === 'YES');
    const noOutcome = outcomes.find(o => o.key === 'NO');

    if (!yesOutcome || !noOutcome) {
      return new Response(
        JSON.stringify({ error: 'Missing outcomes' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const qYes = parseFloat(yesOutcome.shares);
    const qNo = parseFloat(noOutcome.shares);
    const b = parseFloat(market.b);

    let result;
    if (side.startsWith('BUY_')) {
      result = quoteBuy(b, qYes, qNo, side, shares);
      return new Response(
        JSON.stringify({
          price: result.pYes,
          costUsd: result.cost,
          pYes: result.pYes,
          pNo: result.pNo,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      result = quoteSell(b, qYes, qNo, side, shares);
      return new Response(
        JSON.stringify({
          price: result.pYes,
          refundUsd: result.refund,
          pYes: result.pYes,
          pNo: result.pNo,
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