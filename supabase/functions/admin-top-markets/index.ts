import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Fetching top markets data...');

    // Get markets with their trade volumes
    const { data: marketsWithVolume, error: marketsError } = await supabase
      .from('trades')
      .select(`
        market_id,
        cost_usd,
        markets (
          id,
          title,
          slug
        )
      `);

    if (marketsError) {
      console.error('Error fetching markets:', marketsError);
      throw marketsError;
    }

    // Aggregate volume by market
    const marketVolumeMap = new Map<string, { title: string; volume: number; slug: string }>();
    
    marketsWithVolume?.forEach((trade: any) => {
      if (!trade.markets) return;
      
      const marketId = trade.market_id;
      const existing = marketVolumeMap.get(marketId);
      
      if (existing) {
        existing.volume += Number(trade.cost_usd || 0);
      } else {
        marketVolumeMap.set(marketId, {
          title: trade.markets.title,
          volume: Number(trade.cost_usd || 0),
          slug: trade.markets.slug
        });
      }
    });

    // Convert to array and sort by volume
    const topMarkets = Array.from(marketVolumeMap.values())
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 8)
      .map((market, index) => ({
        name: market.title.length > 20 ? market.title.substring(0, 20) + '...' : market.title,
        value: Math.round(market.volume),
        color: getColorForIndex(index),
        slug: market.slug
      }));

    console.log(`Found ${topMarkets.length} top markets`);

    return new Response(
      JSON.stringify({ markets: topMarkets }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in admin-top-markets function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});

function getColorForIndex(index: number): string {
  const colors = [
    '#A78BFA', // purple
    '#F472B6', // pink
    '#FB7185', // rose
    '#FB923C', // orange
    '#FBBF24', // amber
    '#BEF264', // lime
    '#86EFAC', // green
    '#16C784', // emerald
  ];
  return colors[index % colors.length];
}
