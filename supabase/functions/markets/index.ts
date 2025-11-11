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
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    if (search) {
      query = query.ilike('title', `%${search}%`);
    }

    // Pagination
    query = query.range(offset, offset + limit - 1);

    const { data: markets, error } = await query;

    if (error) {
      console.error('Error fetching markets:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch markets' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch outcomes separately for better performance
    const marketIds = markets.map(m => m.id);
    const { data: outcomes } = await supabase
      .from('outcomes')
      .select('market_id, key, shares')
      .in('market_id', marketIds);

    // Create a map for quick lookup
    const outcomesMap = new Map();
    outcomes?.forEach(o => {
      if (!outcomesMap.has(o.market_id)) {
        outcomesMap.set(o.market_id, {});
      }
      outcomesMap.get(o.market_id)[o.key] = o.shares;
    });

    // Calculate current prices for each market
    const marketsWithPrices = markets.map(market => {
      const marketOutcomes = outcomesMap.get(market.id) || {};
      const yesShares = marketOutcomes['YES'] || 0;
      const noShares = marketOutcomes['NO'] || 0;
      const b = parseFloat(market.b);

      const eY = Math.exp(yesShares / b);
      const eN = Math.exp(noShares / b);
      const pYes = eY / (eY + eN);

      return {
        id: market.id,
        slug: market.slug,
        title: market.title,
        category: market.category,
        description: market.description,
        endsAt: market.ends_at,
        status: market.status,
        yes: pYes,
        volume: 0, // TODO: Calculate from trades
        oi: 0, // TODO: Calculate from positions
        thumbnailUrl: market.thumbnail_url,
      };
    });

    return new Response(
      JSON.stringify(marketsWithPrices),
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