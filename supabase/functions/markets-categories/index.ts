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
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch categories of open markets and aggregate counts
    const { data, error } = await supabase
      .from('markets')
      .select('category')
      .eq('status', 'open');

    if (error) {
      console.error('[markets-categories] Error fetching categories:', error);
      // Fallback: return a safe default list so the UI doesn't break
      const fallback = ['CRYPTO', 'POLITICS', 'ECONOMY', 'SPORTS', 'TECHNOLOGY']
        .map((c) => ({ category: c, count: 0 }));
      return new Response(
        JSON.stringify(fallback),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const counts: Record<string, number> = {};
    (data || []).forEach((m: any) => {
      const key = (m.category || 'UNCATEGORIZED').toString();
      counts[key] = (counts[key] || 0) + 1;
    });

    const result = Object.entries(counts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    return new Response(
      JSON.stringify(result),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[markets-categories] Unexpected error:', err);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
