import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { lmsrCost, lmsrPrices, quoteBuy, quoteSell } from "../_shared/lmsrMulti.ts";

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

    // Get user from auth header (simplified - in production parse JWT properly)
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // For now, expect userId in body (in production, extract from JWT)
    const { marketId, outcomeKey, side, shares, userId } = await req.json();

    if (!marketId || !outcomeKey || !side || !shares || shares <= 0 || !userId) {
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
      .eq('market_id', marketId)
      .order('key');

    if (!outcomes || outcomes.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid market' }),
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

    // Calculate cost/refund
    let cost = 0;
    let pricesAfter: number[] = [];
    let isBuy = side === 'BUY';

    if (isBuy) {
      const result = quoteBuy(b, q, outcomeIndex, shares);
      cost = result.cost;
      pricesAfter = result.pricesAfter;
    } else {
      // Check if user has enough shares to sell
      const { data: position } = await supabase
        .from('positions')
        .select('shares')
        .eq('user_id', userId)
        .eq('market_id', marketId)
        .eq('outcome_key', outcomeKey)
        .single();

      const userShares = position ? parseFloat(position.shares) : 0;
      if (userShares < shares) {
        return new Response(
          JSON.stringify({ error: 'Insufficient shares' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const result = quoteSell(b, q, outcomeIndex, shares);
      cost = -result.refund; // negative for refund
      pricesAfter = result.pricesAfter;
    }

    const newPrice = pricesAfter[outcomeIndex];

    // Check balance for buys or check shares for sells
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