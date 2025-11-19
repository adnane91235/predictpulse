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

    console.log('Fetching volume statistics...');

    // Get trades for the last 24 hours grouped by hour
    const { data: trades, error: tradesError } = await supabase
      .from('trades')
      .select('created_at, cost_usd')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: true });

    if (tradesError) {
      console.error('Error fetching trades:', tradesError);
      throw tradesError;
    }

    // Group by hour and calculate volume
    const hourlyVolume = new Map<string, number>();
    
    trades?.forEach((trade) => {
      const hour = new Date(trade.created_at).toISOString().slice(0, 13); // YYYY-MM-DDTHH
      const current = hourlyVolume.get(hour) || 0;
      hourlyVolume.set(hour, current + Number(trade.cost_usd || 0));
    });

    // Create array of last 9 hours
    const volumeData = [];
    for (let i = 8; i >= 0; i--) {
      const date = new Date(Date.now() - i * 60 * 60 * 1000);
      const hour = date.toISOString().slice(0, 13);
      const hourLabel = date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: false });
      
      volumeData.push({
        time: `${hourLabel}h`,
        value: Number((hourlyVolume.get(hour) || 0).toFixed(2))
      });
    }

    // Calculate total volume
    const totalVolume = Array.from(hourlyVolume.values()).reduce((sum, val) => sum + val, 0);

    console.log(`Volume data prepared: ${volumeData.length} data points`);

    return new Response(
      JSON.stringify({ 
        volumeData,
        totalVolume: totalVolume.toFixed(2)
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in admin-volume-stats function:', error);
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
