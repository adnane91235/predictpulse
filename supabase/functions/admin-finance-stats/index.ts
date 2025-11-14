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
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const token = authHeader.replace('Bearer ', '');
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Verify the JWT token exists in sessions table
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('user_id')
      .eq('jwt_id', token)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (sessionError || !session) {
      console.error('Session verification failed:', sessionError);
      return new Response(JSON.stringify({ error: 'Invalid or expired session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check user role
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user_id)
      .single();

    if (userError || !userData || !['ADMIN', 'OWNER'].includes(userData.role)) {
      console.error('Role check failed:', userError, userData);
      return new Response(JSON.stringify({ error: 'Forbidden - Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get total trading volume
    const { data: trades } = await supabase
      .from('trades')
      .select('cost_usd');
    
    const totalVolume = trades?.reduce((sum, t) => sum + Number(t.cost_usd), 0) || 0;
    const platformRevenue = totalVolume * 0.18; // 18% commission

    // Get resolved markets count
    const { count: resolvedCount } = await supabase
      .from('markets')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'resolved');

    // Get total users
    const { count: totalUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    // Get daily volume and revenue for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: recentTrades } = await supabase
      .from('trades')
      .select('cost_usd, created_at')
      .gte('created_at', thirtyDaysAgo.toISOString());

    // Group by date
    const dailyStats: Record<string, { volume: number; revenue: number }> = {};
    recentTrades?.forEach(trade => {
      const date = new Date(trade.created_at).toISOString().split('T')[0];
      if (!dailyStats[date]) {
        dailyStats[date] = { volume: 0, revenue: 0 };
      }
      const vol = Number(trade.cost_usd);
      dailyStats[date].volume += vol;
      dailyStats[date].revenue += vol * 0.18;
    });

    const chartData = Object.entries(dailyStats)
      .map(([date, stats]) => ({
        date,
        volume: stats.volume,
        revenue: stats.revenue
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Get recent payouts (from resolved markets)
    const { data: recentPayouts } = await supabase
      .from('markets')
      .select('id, title, resolution, created_at')
      .eq('status', 'resolved')
      .order('created_at', { ascending: false })
      .limit(5);

    return new Response(
      JSON.stringify({
        totalVolume,
        platformRevenue,
        resolvedMarkets: resolvedCount || 0,
        totalUsers: totalUsers || 0,
        chartData,
        recentPayouts: recentPayouts || []
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in admin-finance-stats function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
