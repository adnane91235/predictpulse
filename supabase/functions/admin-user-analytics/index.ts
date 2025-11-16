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

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userError || !userData || !['ADMIN', 'OWNER'].includes(userData.role)) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch user growth data (last 30 days)
    const { data: users } = await supabase
      .from('users')
      .select('created_at, last_login_at')
      .order('created_at', { ascending: true });

    // Calculate daily user registrations
    const dailyGrowth: { [key: string]: number } = {};
    const dailyActive: { [key: string]: number } = {};
    
    users?.forEach(u => {
      const date = new Date(u.created_at).toISOString().split('T')[0];
      dailyGrowth[date] = (dailyGrowth[date] || 0) + 1;
      
      const loginDate = new Date(u.last_login_at).toISOString().split('T')[0];
      dailyActive[loginDate] = (dailyActive[loginDate] || 0) + 1;
    });

    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return date.toISOString().split('T')[0];
    });

    const userGrowth = last30Days.map(date => ({
      date,
      new_users: dailyGrowth[date] || 0,
      active_users: dailyActive[date] || 0,
    }));

    // Fetch engagement metrics
    const { data: trades } = await supabase
      .from('trades')
      .select('user_id, created_at, cost_usd');

    const userTradeCount: { [key: string]: number } = {};
    const userVolume: { [key: string]: number } = {};
    
    trades?.forEach(t => {
      userTradeCount[t.user_id] = (userTradeCount[t.user_id] || 0) + 1;
      userVolume[t.user_id] = (userVolume[t.user_id] || 0) + Number(t.cost_usd);
    });

    const avgTradesPerUser = Object.values(userTradeCount).reduce((a, b) => a + b, 0) / (users?.length || 1);
    const avgVolumePerUser = Object.values(userVolume).reduce((a, b) => a + b, 0) / (users?.length || 1);

    // Calculate retention cohorts
    const cohorts: { [key: string]: { total: number; retained: { [key: string]: number } } } = {};
    
    users?.forEach(u => {
      const cohortMonth = new Date(u.created_at).toISOString().slice(0, 7);
      if (!cohorts[cohortMonth]) {
        cohorts[cohortMonth] = { total: 0, retained: {} };
      }
      cohorts[cohortMonth].total++;
      
      const loginMonth = new Date(u.last_login_at).toISOString().slice(0, 7);
      cohorts[cohortMonth].retained[loginMonth] = (cohorts[cohortMonth].retained[loginMonth] || 0) + 1;
    });

    // Top traders
    const topTraders = Object.entries(userVolume)
      .map(([userId, volume]) => ({
        user_id: userId,
        volume,
        trades: userTradeCount[userId],
      }))
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 10);

    // Get user details for top traders
    const topTraderIds = topTraders.map(t => t.user_id);
    const { data: topTraderDetails } = await supabase
      .from('users')
      .select('id, username, avatar_url')
      .in('id', topTraderIds);

    const enrichedTopTraders = topTraders.map(trader => {
      const details = topTraderDetails?.find(d => d.id === trader.user_id);
      return {
        ...trader,
        username: details?.username,
        avatar_url: details?.avatar_url,
      };
    });

    // Calculate engagement distribution
    const tradeDistribution = {
      '0': 0,
      '1-5': 0,
      '6-20': 0,
      '21-50': 0,
      '50+': 0,
    };

    Object.values(userTradeCount).forEach(count => {
      if (count === 0) tradeDistribution['0']++;
      else if (count <= 5) tradeDistribution['1-5']++;
      else if (count <= 20) tradeDistribution['6-20']++;
      else if (count <= 50) tradeDistribution['21-50']++;
      else tradeDistribution['50+']++;
    });

    return new Response(
      JSON.stringify({
        userGrowth,
        totalUsers: users?.length || 0,
        avgTradesPerUser: Math.round(avgTradesPerUser * 100) / 100,
        avgVolumePerUser: Math.round(avgVolumePerUser * 100) / 100,
        cohorts,
        topTraders: enrichedTopTraders,
        tradeDistribution,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in admin-user-analytics:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
