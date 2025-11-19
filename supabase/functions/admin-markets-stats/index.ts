import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Fetching markets statistics...');

    // Get all markets
    const { data: allMarkets, error: allMarketsError } = await supabase
      .from('markets')
      .select('id, created_at, status');

    if (allMarketsError) {
      console.error('Error fetching markets:', allMarketsError);
      throw allMarketsError;
    }

    // Count open markets
    const openMarkets = allMarkets?.filter(m => m.status === 'open').length || 0;
    const totalMarkets = allMarkets?.length || 0;

    // Group markets by creation time (hourly for last 9 hours)
    const hourlyOpenMarkets = new Map<string, number>();
    const hourlyTotalMarkets = new Map<string, number>();

    // Initialize last 9 hours
    for (let i = 8; i >= 0; i--) {
      const date = new Date(Date.now() - i * 60 * 60 * 1000);
      const hour = date.toISOString().slice(0, 13);
      hourlyOpenMarkets.set(hour, 0);
      hourlyTotalMarkets.set(hour, 0);
    }

    // Count markets created up to each hour
    allMarkets?.forEach((market) => {
      const createdDate = new Date(market.created_at);
      
      for (const [hour] of hourlyTotalMarkets) {
        const hourDate = new Date(hour + ':00:00');
        if (createdDate <= hourDate) {
          hourlyTotalMarkets.set(hour, (hourlyTotalMarkets.get(hour) || 0) + 1);
          if (market.status === 'open') {
            hourlyOpenMarkets.set(hour, (hourlyOpenMarkets.get(hour) || 0) + 1);
          }
        }
      }
    });

    // Create arrays for charts
    const openMarketsData = [];
    const totalMarketsData = [];
    
    for (let i = 8; i >= 0; i--) {
      const date = new Date(Date.now() - i * 60 * 60 * 1000);
      const hour = date.toISOString().slice(0, 13);
      const hourLabel = date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: false });
      
      openMarketsData.push({
        time: `${hourLabel}h`,
        value: hourlyOpenMarkets.get(hour) || 0
      });
      
      totalMarketsData.push({
        time: `${hourLabel}h`,
        value: hourlyTotalMarkets.get(hour) || 0
      });
    }

    console.log(`Markets data prepared: ${openMarketsData.length} data points`);

    return new Response(
      JSON.stringify({ 
        openMarketsData,
        totalMarketsData,
        openMarkets,
        totalMarkets
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in admin-markets-stats function:', error);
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
