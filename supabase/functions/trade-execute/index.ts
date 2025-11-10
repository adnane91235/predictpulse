import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// LMSR pricing functions (duplicate from quote for now)
function lmsrCost(b: number, qYes: number, qNo: number): number {
  return b * Math.log(Math.exp(qYes / b) + Math.exp(qNo / b));
}

function lmsrPriceYes(b: number, qYes: number, qNo: number): number {
  const eY = Math.exp(qYes / b);
  const eN = Math.exp(qNo / b);
  return eY / (eY + eN);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get user from auth header (simplified - in production parse JWT properly)
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // For now, expect userId in body (in production, extract from JWT)
    const { marketId, side, shares, userId } = await req.json();

    if (!marketId || !side || !shares || shares <= 0 || !userId) {
      return new Response(
        JSON.stringify({ error: 'Invalid parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch market
    const { data: market, error: marketError } = await supabase
      .from('markets')
      .select('*')
      .eq('id', marketId)
      .single();

    if (marketError || !market || market.status !== 'open') {
      return new Response(
        JSON.stringify({ error: 'Market not available' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch outcomes
    const { data: outcomes } = await supabase
      .from('outcomes')
      .select('*')
      .eq('market_id', marketId);

    const yesOutcome = outcomes?.find(o => o.key === 'YES');
    const noOutcome = outcomes?.find(o => o.key === 'NO');

    if (!yesOutcome || !noOutcome) {
      return new Response(
        JSON.stringify({ error: 'Invalid market' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const qYes = parseFloat(yesOutcome.shares);
    const qNo = parseFloat(noOutcome.shares);
    const b = parseFloat(market.b);

    // Calculate cost/refund
    let cost = 0;
    let newQYes = qYes;
    let newQNo = qNo;
    let isBuy = side.startsWith('BUY_');

    if (side === 'BUY_YES') {
      newQYes += shares;
    } else if (side === 'BUY_NO') {
      newQNo += shares;
    } else if (side === 'SELL_YES') {
      newQYes -= shares;
    } else if (side === 'SELL_NO') {
      newQNo -= shares;
    }

    const before = lmsrCost(b, qYes, qNo);
    const after = lmsrCost(b, newQYes, newQNo);
    cost = isBuy ? (after - before) : (before - after);

    const newPrice = lmsrPriceYes(b, newQYes, newQNo);

    // Check balance for buys
    if (isBuy && parseFloat(user.balance_usd) < cost) {
      return new Response(
        JSON.stringify({ error: 'Insufficient balance' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check shares for sells
    if (!isBuy) {
      const { data: position } = await supabase
        .from('positions')
        .select('*')
        .eq('user_id', userId)
        .eq('market_id', marketId)
        .maybeSingle();

      const hasShares = side === 'SELL_YES'
        ? position && parseFloat(position.yes_shares) >= shares
        : position && parseFloat(position.no_shares) >= shares;

      if (!hasShares) {
        return new Response(
          JSON.stringify({ error: 'Insufficient shares' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Execute trade in transaction
    // Update user balance
    const newBalance = isBuy
      ? parseFloat(user.balance_usd) - cost
      : parseFloat(user.balance_usd) + cost;

    await supabase
      .from('users')
      .update({ balance_usd: newBalance })
      .eq('id', userId);

    // Update outcomes
    await supabase
      .from('outcomes')
      .update({ shares: newQYes })
      .eq('id', yesOutcome.id);

    await supabase
      .from('outcomes')
      .update({ shares: newQNo })
      .eq('id', noOutcome.id);

    // Create trade record
    const { data: trade } = await supabase
      .from('trades')
      .insert({
        user_id: userId,
        market_id: marketId,
        side,
        price: newPrice,
        shares,
        cost_usd: cost,
      })
      .select()
      .single();

    // Update position
    const { data: existingPosition } = await supabase
      .from('positions')
      .select('*')
      .eq('user_id', userId)
      .eq('market_id', marketId)
      .maybeSingle();

    if (existingPosition) {
      let newYesShares = parseFloat(existingPosition.yes_shares);
      let newNoShares = parseFloat(existingPosition.no_shares);

      if (side === 'BUY_YES') newYesShares += shares;
      else if (side === 'BUY_NO') newNoShares += shares;
      else if (side === 'SELL_YES') newYesShares -= shares;
      else if (side === 'SELL_NO') newNoShares -= shares;

      await supabase
        .from('positions')
        .update({
          yes_shares: newYesShares,
          no_shares: newNoShares,
        })
        .eq('id', existingPosition.id);
    } else {
      await supabase
        .from('positions')
        .insert({
          user_id: userId,
          market_id: marketId,
          yes_shares: side === 'BUY_YES' ? shares : 0,
          no_shares: side === 'BUY_NO' ? shares : 0,
        });
    }

    return new Response(
      JSON.stringify({
        tradeId: trade?.id,
        filled: true,
        newBalanceUsd: newBalance,
        price: newPrice,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in trade-execute:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});