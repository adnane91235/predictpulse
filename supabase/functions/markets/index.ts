import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { lmsrPrices } from "../_shared/lmsrMulti.ts";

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
    const sort = url.searchParams.get('sort') || 'default'; // default keeps polymarket_order
    const limitParam = parseInt(url.searchParams.get('limit') || '1000', 10);
    const offsetParam = parseInt(url.searchParams.get('offset') || '0', 10);
    const limit = Math.min(Math.max(1, isNaN(limitParam) ? 1000 : limitParam), 2000);
    const offset = Math.max(0, isNaN(offsetParam) ? 0 : offsetParam);

    let query = supabase
      .from('markets')
      .select('id, slug, title, category, description, ends_at, status, b, thumbnail_url, polymarket_order, created_at, dimension_key, canonical_topic, canonical_params, metadata')
      .eq('status', status)
      .order('polymarket_order', { ascending: true });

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

    // Fetch outcomes for price calculation
    const marketIds = markets.map(m => m.id);
    
    const [outcomesRes, tradesRes, positionsRes] = await Promise.all([
      supabase.from('outcomes').select('market_id, key, label, shares, color').in('market_id', marketIds),
      supabase.from('trades').select('market_id, cost_usd, created_at').in('market_id', marketIds),
      supabase.from('positions').select('market_id, outcome_key, shares').in('market_id', marketIds)
    ]);

    // Create maps for quick lookup
    const outcomesMap = new Map();
    outcomesRes.data?.forEach(o => {
      if (!outcomesMap.has(o.market_id)) {
        outcomesMap.set(o.market_id, []);
      }
      outcomesMap.get(o.market_id).push(o);
    });

    // Calculate volume, trending score, and 24h change per market
    const volumeMap = new Map();
    const volume24hMap = new Map();
    const volumePrev24hMap = new Map();
    const trendingScoreMap = new Map();
    const now = Date.now();
    const ONE_DAY = 24 * 60 * 60 * 1000;
    
    tradesRes.data?.forEach(t => {
      const tradeValue = parseFloat(t.cost_usd);
      const current = volumeMap.get(t.market_id) || 0;
      volumeMap.set(t.market_id, current + tradeValue);
      
      // Calculate trending score with time decay
      const tradeTime = new Date(t.created_at).getTime();
      const hoursSinceTrace = (now - tradeTime) / (1000 * 60 * 60);
      
      // Time decay factor: recent trades weighted more heavily
      // Last 24h: full weight, decays exponentially after
      const timeDecayFactor = Math.exp(-hoursSinceTrace / 48);
      
      const currentScore = trendingScoreMap.get(t.market_id) || 0;
      const tradeScore = tradeValue * timeDecayFactor;
      trendingScoreMap.set(t.market_id, currentScore + tradeScore);
      
      // Calculate 24h volume for comparison
      const timeDiff = now - tradeTime;
      if (timeDiff <= ONE_DAY) {
        const vol24h = volume24hMap.get(t.market_id) || 0;
        volume24hMap.set(t.market_id, vol24h + tradeValue);
      } else if (timeDiff > ONE_DAY && timeDiff <= 2 * ONE_DAY) {
        const volPrev24h = volumePrev24hMap.get(t.market_id) || 0;
        volumePrev24hMap.set(t.market_id, volPrev24h + tradeValue);
      }
    });

    // Calculate open interest per market
    const oiMap = new Map();
    positionsRes.data?.forEach(p => {
      const current = oiMap.get(p.market_id) || 0;
      const positionSize = Math.abs(parseFloat(p.shares));
      oiMap.set(p.market_id, current + positionSize);
    });

    // Calculate prices and derive sortable metrics
    const marketsWithPrices = markets.map(market => {
      const outcomes = outcomesMap.get(market.id) || [];
      const b = parseFloat(market.b);

      // Calculate LMSR prices for all outcomes
      const sharesArray = outcomes.map((o: any) => parseFloat(o.shares));
      const prices = sharesArray.length > 0 ? lmsrPrices(b, sharesArray) : [];

      // Attach prices to outcomes
      const outcomesWithPrices = outcomes.map((o: any, i: number) => ({
        key: o.key,
        label: o.label,
        price: prices[i] || 0,
        shares: parseFloat(o.shares),
        color: o.color
      }));

      const volume = volumeMap.get(market.id) || 0;
      const oi = oiMap.get(market.id) || 0;
      const trendingScore = trendingScoreMap.get(market.id) || 0;
      
      // Calculate 24h volume change percentage
      const vol24h = volume24hMap.get(market.id) || 0;
      const volPrev24h = volumePrev24hMap.get(market.id) || 0;
      let volumeChange24h = 0;
      if (volPrev24h > 0) {
        volumeChange24h = ((vol24h - volPrev24h) / volPrev24h) * 100;
      } else if (vol24h > 0) {
        volumeChange24h = 100; // New volume in last 24h
      }

      return {
        id: market.id,
        slug: market.slug,
        title: market.title,
        category: market.category,
        description: market.description,
        endsAt: market.ends_at,
        status: market.status,
        outcomes: outcomesWithPrices,
        volume,
        oi,
        trendingScore,
        volumeChange24h,
        thumbnailUrl: market.thumbnail_url,
        createdAt: market.created_at,
        dimensionKey: market.dimension_key,
        canonicalTopic: market.canonical_topic,
        canonicalParams: market.canonical_params,
        metadata: market.metadata
      } as any;
    });

    // Apply sorting
    let sorted = [...marketsWithPrices];
    switch (sort) {
      case 'trending': // Polymarket-style: recent activity with time decay
        sorted.sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));
        break;
      case 'popular': // most volume overall
        sorted.sort((a, b) => (b.volume || 0) - (a.volume || 0));
        break;
      case 'ending': // soonest to end
        sorted.sort((a, b) => new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime());
        break;
      case 'new': // newest markets first
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        // keep polymarket_order
        break;
    }

    // Apply pagination
    const paginatedMarkets = sorted.slice(offset, offset + limit);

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