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

    console.log('Fetching top traders data...');

    // Get all trades with user information
    const { data: trades, error: tradesError } = await supabase
      .from('trades')
      .select('user_id, cost_usd, shares, users(username, wallet_address)');

    if (tradesError) {
      console.error('Error fetching trades:', tradesError);
      throw tradesError;
    }

    console.log(`Found ${trades?.length || 0} trades`);

    // Aggregate by user
    const traderMap = new Map<string, { 
      username: string; 
      tradeCount: number; 
      volume: number;
      wallet: string;
    }>();
    
    trades?.forEach((trade: any) => {
      if (!trade.users) return;
      
      const userId = trade.user_id;
      const existing = traderMap.get(userId);
      
      if (existing) {
        existing.tradeCount += 1;
        existing.volume += Number(trade.cost_usd || 0);
      } else {
        traderMap.set(userId, {
          username: trade.users.username || trade.users.wallet_address?.slice(0, 8),
          tradeCount: 1,
          volume: Number(trade.cost_usd || 0),
          wallet: trade.users.wallet_address
        });
      }
    });

    // Convert to array and sort by trade count
    const topTraders = Array.from(traderMap.values())
      .sort((a, b) => b.tradeCount - a.tradeCount)
      .slice(0, 7)
      .map((trader, index) => ({
        name: trader.username,
        trades: trader.tradeCount,
        volume: Math.round(trader.volume),
        color: '#16C784'
      }));

    console.log(`Returning ${topTraders.length} top traders`);

    return new Response(
      JSON.stringify({ traders: topTraders }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in admin-top-traders function:', error);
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
