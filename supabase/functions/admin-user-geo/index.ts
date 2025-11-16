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

    // Fetch sessions with IPs
    const { data: sessions } = await supabase
      .from('sessions')
      .select('ip, user_id, created_at');

    // Fetch trades for volume calculation
    const { data: trades } = await supabase
      .from('trades')
      .select('user_id, cost_usd');

    // Calculate volume per user
    const userVolume: { [key: string]: number } = {};
    trades?.forEach(t => {
      userVolume[t.user_id] = (userVolume[t.user_id] || 0) + Number(t.cost_usd);
    });

    // Group by IP and approximate location
    const locationData: { [key: string]: { users: Set<string>; volume: number; country: string; coordinates: [number, number] } } = {};

    for (const session of sessions || []) {
      if (!session.ip) continue;

      // Use free IP geolocation API
      try {
        const response = await fetch(`http://ip-api.com/json/${session.ip}?fields=status,country,countryCode,lat,lon`);
        const geoData = await response.json();

        if (geoData.status === 'success') {
          const key = geoData.countryCode;
          if (!locationData[key]) {
            locationData[key] = {
              users: new Set(),
              volume: 0,
              country: geoData.country,
              coordinates: [geoData.lon, geoData.lat],
            };
          }
          locationData[key].users.add(session.user_id);
          locationData[key].volume += userVolume[session.user_id] || 0;
        }
      } catch (error) {
        console.error('Geolocation error for IP:', session.ip, error);
        // Continue with next IP
      }
    }

    // Convert to array format
    const geoDistribution = Object.entries(locationData).map(([code, data]) => ({
      countryCode: code,
      country: data.country,
      userCount: data.users.size,
      volume: Math.round(data.volume * 100) / 100,
      coordinates: data.coordinates,
    })).sort((a, b) => b.volume - a.volume);

    return new Response(
      JSON.stringify({
        geoDistribution,
        totalCountries: geoDistribution.length,
        totalUsers: sessions?.length || 0,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in admin-user-geo:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
