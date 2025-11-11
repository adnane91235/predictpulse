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
    
    // Check if requesting categories
    if (url.searchParams.get('get_categories') === 'true') {
      const { data: categories, error } = await supabase
        .from('markets')
        .select('category')
        .eq('status', 'open');

      if (error) {
        console.error('Error fetching categories:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch categories' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Count occurrences of each category
      const counts: Record<string, number> = {};
      categories.forEach((m: any) => {
        counts[m.category] = (counts[m.category] || 0) + 1;
      });

      // Convert to array and sort by count
      const result = Object.entries(counts)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);

      return new Response(
        JSON.stringify(result),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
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
      .select(`
        *,
        outcomes:outcomes(*)
      `)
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

    // Calculate current prices for each market
    const marketsWithPrices = markets.map(market => {
      const yesShares = market.outcomes?.find((o: any) => o.key === 'YES')?.shares || 0;
      const noShares = market.outcomes?.find((o: any) => o.key === 'NO')?.shares || 0;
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