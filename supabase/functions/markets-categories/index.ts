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

    // Fetch categories of open markets in pages to avoid default row limits
    const PAGE_SIZE = 1000;
    let offset = 0;
    const counts: Record<string, number> = {};

    while (true) {
      const { data, error } = await supabase
        .from('markets')
        .select('category')
        .eq('status', 'open')
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) {
        console.error('[markets-categories] Error fetching categories (paged):', error);
        // Fallback: return a safe default list so the UI doesn't break
        const fallback = ['CRYPTO', 'POLITICS', 'ECONOMY', 'SPORTS', 'TECHNOLOGY']
          .map((c) => ({ category: c, count: 0 }));
        return new Response(
          JSON.stringify(fallback),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      (data || []).forEach((m: any) => {
        const key = (m.category || 'UNCATEGORIZED').toString();
        counts[key] = (counts[key] || 0) + 1;
      });

      if (!data || data.length < PAGE_SIZE) {
        break;
      }
      offset += PAGE_SIZE;
    }

    const result = Object.entries(counts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // If there are no results, still return a default list
    if (result.length === 0) {
      const fallback = ['CRYPTO', 'POLITICS', 'ECONOMY', 'SPORTS', 'TECHNOLOGY']
        .map((c) => ({ category: c, count: 0 }));
      return new Response(
        JSON.stringify(fallback),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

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
