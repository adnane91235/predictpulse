import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
      }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Check if user is admin
    const { data: userData } = await supabaseClient
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || !['ADMIN', 'OWNER'].includes(userData.role)) {
      throw new Error('Unauthorized - Admin access required');
    }

    // Fetch all markets with outcomes and trades
    const { data: markets, error: marketsError } = await supabaseClient
      .from('markets')
      .select('*')
      .order('created_at', { ascending: false });

    if (marketsError) throw marketsError;

    const { data: outcomes, error: outcomesError } = await supabaseClient
      .from('outcomes')
      .select('*');

    if (outcomesError) throw outcomesError;

    const { data: trades, error: tradesError } = await supabaseClient
      .from('trades')
      .select('*')
      .order('created_at', { ascending: false });

    if (tradesError) throw tradesError;

    const { data: positions, error: positionsError } = await supabaseClient
      .from('positions')
      .select('*');

    if (positionsError) throw positionsError;

    // Calculate market metrics
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Market status distribution
    const statusDistribution = markets.reduce((acc, m) => {
      acc[m.status] = (acc[m.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Category performance
    const categoryStats = markets.reduce((acc, market) => {
      if (!acc[market.category]) {
        acc[market.category] = { trades: 0, volume: 0, markets: 0, avgVolume: 0 };
      }
      acc[market.category].markets += 1;

      const marketTrades = trades.filter(t => t.market_id === market.id);
      acc[market.category].trades += marketTrades.length;
      acc[market.category].volume += marketTrades.reduce((sum, t) => sum + Number(t.cost_usd), 0);

      return acc;
    }, {} as Record<string, any>);

    // Calculate average volume per market for each category
    Object.keys(categoryStats).forEach(cat => {
      categoryStats[cat].avgVolume = categoryStats[cat].volume / categoryStats[cat].markets;
    });

    // Most traded markets
    const marketTradeStats = markets.map(market => {
      const marketTrades = trades.filter(t => t.market_id === market.id);
      const volume = marketTrades.reduce((sum, t) => sum + Number(t.cost_usd), 0);
      const marketPositions = positions.filter(p => p.market_id === market.id);
      const openInterest = marketPositions.reduce((sum, p) => sum + Math.abs(Number(p.shares)), 0);

      return {
        id: market.id,
        title: market.title,
        category: market.category,
        status: market.status,
        trades: marketTrades.length,
        volume,
        openInterest,
        createdAt: market.created_at,
      };
    }).sort((a, b) => b.volume - a.volume);

    // Market creation trend (last 30 days)
    const marketCreationTrend = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const count = markets.filter(m => {
        const createdDate = new Date(m.created_at).toISOString().split('T')[0];
        return createdDate === dateStr;
      }).length;

      marketCreationTrend.push({
        date: dateStr,
        count,
        label: new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      });
    }

    // Market lifecycle analysis (time from creation to resolution)
    const resolvedMarkets = markets.filter(m => m.status === 'resolved');
    const lifecycleData = resolvedMarkets.map(m => {
      const created = new Date(m.created_at);
      const ended = new Date(m.ends_at);
      const daysActive = Math.floor((ended.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
      return {
        marketId: m.id,
        title: m.title,
        category: m.category,
        daysActive,
        volume: trades.filter(t => t.market_id === m.id).reduce((sum, t) => sum + Number(t.cost_usd), 0),
      };
    });

    // Group lifecycle by duration ranges
    const lifecycleRanges = [
      { range: '0-7 days', min: 0, max: 7, count: 0, volume: 0 },
      { range: '8-14 days', min: 8, max: 14, count: 0, volume: 0 },
      { range: '15-30 days', min: 15, max: 30, count: 0, volume: 0 },
      { range: '31-60 days', min: 31, max: 60, count: 0, volume: 0 },
      { range: '60+ days', min: 61, max: Infinity, count: 0, volume: 0 },
    ];

    lifecycleData.forEach(m => {
      const range = lifecycleRanges.find(r => m.daysActive >= r.min && m.daysActive <= r.max);
      if (range) {
        range.count += 1;
        range.volume += m.volume;
      }
    });

    // Trading volume trend by day (last 30 days)
    const volumeTrend = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayTrades = trades.filter(t => {
        const tradeDate = new Date(t.created_at).toISOString().split('T')[0];
        return tradeDate === dateStr;
      });

      volumeTrend.push({
        date: dateStr,
        volume: dayTrades.reduce((sum, t) => sum + Number(t.cost_usd), 0),
        trades: dayTrades.length,
        label: new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      });
    }

    // Overall stats
    const totalVolume = trades.reduce((sum, t) => sum + Number(t.cost_usd), 0);
    const totalTrades = trades.length;
    const avgTradeSize = totalTrades > 0 ? totalVolume / totalTrades : 0;
    const activeMarkets = markets.filter(m => m.status === 'open').length;

    const response = {
      overview: {
        totalMarkets: markets.length,
        activeMarkets,
        resolvedMarkets: resolvedMarkets.length,
        totalVolume,
        totalTrades,
        avgTradeSize,
      },
      statusDistribution: Object.entries(statusDistribution).map(([status, count]) => ({
        status,
        count: count as number,
        percentage: ((count as number) / markets.length) * 100,
      })),
      categoryStats: Object.entries(categoryStats).map(([category, stats]) => ({
        category,
        markets: (stats as any).markets,
        trades: (stats as any).trades,
        volume: (stats as any).volume,
        avgVolume: (stats as any).avgVolume,
      })).sort((a, b) => b.volume - a.volume),
      topMarkets: marketTradeStats.slice(0, 10),
      marketCreationTrend,
      volumeTrend,
      lifecycleRanges,
      lifecycleData: lifecycleData.sort((a, b) => b.volume - a.volume).slice(0, 20),
    };

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in admin-market-analytics:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
