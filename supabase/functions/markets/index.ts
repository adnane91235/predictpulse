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
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    
    // Category counts endpoint moved to standalone function markets-categories
    // Keeping markets function focused on listing markets only.

    
    // Normal markets query
    const status = url.searchParams.get('status') || 'open';
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search');
    const limitParam = parseInt(url.searchParams.get('limit') || '1000', 10);
    const offsetParam = parseInt(url.searchParams.get('offset') || '0', 10);
    const limit = Math.min(Math.max(1, isNaN(limitParam) ? 1000 : limitParam), 2000);
    const offset = Math.max(0, isNaN(offsetParam) ? 0 : offsetParam);

    let query = supabase
      .from('markets')
      .select('id, slug, title, category, description, ends_at, status, b, thumbnail_url')
      .eq('status', status);

    if (category) {
      query = query.eq('category', category);
    }

    if (search) {
      query = query.ilike('title', `%${search}%`);
    }

    const { data: markets, error } = await query;

    if (error) {
      console.error('Error fetching markets:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch markets' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch outcomes, trades volume, and positions for accuracy scoring
    const marketIds = markets.map(m => m.id);
    
    const [outcomesRes, tradesRes, positionsRes] = await Promise.all([
      supabase.from('outcomes').select('market_id, key, shares').in('market_id', marketIds),
      supabase.from('trades').select('market_id, cost_usd').in('market_id', marketIds),
      supabase.from('positions').select('market_id, yes_shares, no_shares').in('market_id', marketIds)
    ]);

    // Create maps for quick lookup
    const outcomesMap = new Map();
    outcomesRes.data?.forEach(o => {
      if (!outcomesMap.has(o.market_id)) {
        outcomesMap.set(o.market_id, {});
      }
      outcomesMap.get(o.market_id)[o.key] = o.shares;
    });

    // Calculate volume per market
    const volumeMap = new Map();
    tradesRes.data?.forEach(t => {
      const current = volumeMap.get(t.market_id) || 0;
      volumeMap.set(t.market_id, current + parseFloat(t.cost_usd));
    });

    // Calculate open interest per market
    const oiMap = new Map();
    positionsRes.data?.forEach(p => {
      const current = oiMap.get(p.market_id) || 0;
      const positionSize = Math.abs(parseFloat(p.yes_shares)) + Math.abs(parseFloat(p.no_shares));
      oiMap.set(p.market_id, current + positionSize);
    });

    // Calculate prices and accuracy scores
    const marketsWithPrices = markets.map(market => {
      const marketOutcomes = outcomesMap.get(market.id) || {};
      const yesShares = marketOutcomes['YES'] || 0;
      const noShares = marketOutcomes['NO'] || 0;
      const b = parseFloat(market.b);

      const eY = Math.exp(yesShares / b);
      const eN = Math.exp(noShares / b);
      const pYes = eY / (eY + eN);

      const volume = volumeMap.get(market.id) || 0;
      const oi = oiMap.get(market.id) || 0;

      // Accuracy score: higher volume + OI = more accurate pricing
      // Bonus for probabilities in "interesting" range (0.2-0.8)
      const liquidityScore = Math.log(1 + volume) + Math.log(1 + oi);
      const uncertaintyBonus = pYes >= 0.2 && pYes <= 0.8 ? 2 : 0;
      const accuracyScore = liquidityScore + uncertaintyBonus;

      return {
        id: market.id,
        slug: market.slug,
        title: market.title,
        category: market.category,
        description: market.description,
        endsAt: market.ends_at,
        status: market.status,
        yes: pYes,
        volume,
        oi,
        thumbnailUrl: market.thumbnail_url,
        accuracyScore
      };
    });

    // Sort by accuracy score (most accurate first)
    marketsWithPrices.sort((a, b) => b.accuracyScore - a.accuracyScore);

    // Apply pagination after sorting
    const paginatedMarkets = marketsWithPrices
      .slice(offset, offset + limit)
      .map(({ accuracyScore, ...market }) => market); // Remove internal score from response

    return new Response(
      JSON.stringify(paginatedMarkets),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in markets function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});