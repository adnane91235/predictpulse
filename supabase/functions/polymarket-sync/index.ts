import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log('Fetching active/future markets from Polymarket Gamma API...');
    
    let allMarkets: any[] = [];
    let offset = 0;
    const limit = 100;
    let hasMore = true;
    
    // Paginate through all markets
    while (hasMore && offset < 1000) { // Safety limit of 10 pages
      const url = `https://gamma-api.polymarket.com/markets?limit=${limit}&offset=${offset}`;
      console.log(`Fetching page: offset=${offset}, limit=${limit}`);
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Polymarket API error: ${response.status}`);
      }

      const data = await response.json();
      const markets = Array.isArray(data) ? data : (data?.data || data?.markets || []);
      
      if (!Array.isArray(markets) || markets.length === 0) {
        hasMore = false;
        break;
      }
      
      allMarkets = allMarkets.concat(markets);
      console.log(`Fetched ${markets.length} markets, total so far: ${allMarkets.length}`);
      
      if (markets.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }
    
    console.log(`Total fetched: ${allMarkets.length} markets from Polymarket`);
    
    // Filter for active, future markets on client side
    const now = Date.now();
    const polymarkets = allMarkets.filter(m => {
      if (m.closed === true) return false;
      if (m.archived === true) return false;
      
      const endDate = m.endDate || m.endDateIso;
      if (!endDate) return false;
      
      const endsAt = new Date(endDate).getTime();
      return endsAt > now;
    });
    
    console.log(`After filtering: ${polymarkets.length} active/future markets`);

    // Get existing market slugs to avoid duplicates
    const { data: existingMarkets } = await supabase
      .from('markets')
      .select('slug, title');
    
    const existingSlugs = new Set(existingMarkets?.map(m => m.slug) || []);
    const existingTitles = new Set(existingMarkets?.map(m => m.title.toLowerCase()) || []);

    let imported = 0;
    let skipped = 0;
    
    console.log(`Starting import for ${polymarkets.length} filtered markets...`);

    for (const poly of polymarkets) {
      const title = poly.question || poly.title || '';
      if (!title || title.length < 10) {
        skipped++;
        continue;
      }
      
      const slug = poly.slug || createSlug(title);
      if (existingSlugs.has(slug)) {
        skipped++;
        continue;
      }
      
      const endDateStr = poly.endDate || poly.endDateIso;
      const endsAt = new Date(endDateStr);
      
      const category = mapCategory(poly.category || 'ECONOMY');

      try {
        // Insert market
        const { data: market, error: marketError } = await supabase
          .from('markets')
          .insert({
            slug,
            title,
            description: poly.description || `Imported from Polymarket: ${title}`,
            category,
            ends_at: endsAt.toISOString(),
            status: 'open',
            b: 500 // LMSR liquidity parameter
          })
          .select()
          .single();

        if (marketError) {
          console.error(`Failed to insert market ${slug}:`, marketError);
          skipped++;
          continue;
        }

        // Insert outcomes (YES/NO)
        const { error: outcomesError } = await supabase
          .from('outcomes')
          .insert([
            { market_id: market.id, key: 'YES', shares: 0 },
            { market_id: market.id, key: 'NO', shares: 0 }
          ]);

        if (outcomesError) {
          console.error(`Failed to insert outcomes for ${slug}:`, outcomesError);
        }

        imported++;
        existingSlugs.add(slug);
        existingTitles.add(title.toLowerCase());

        console.log(`✅ Imported: ${title}`);

      } catch (err) {
        console.error(`Error processing market ${title}:`, err);
        skipped++;
      }

      // No limit - import all markets
    }

    return new Response(
      JSON.stringify({
        success: true,
        imported,
        skipped,
        message: `Imported ${imported} markets, skipped ${skipped}`
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in polymarket-sync:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        success: false 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});

function createSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 70);
}

function mapCategory(polyCategory: string): string {
  const categoryMap: Record<string, string> = {
    'crypto': 'CRYPTO',
    'cryptocurrency': 'CRYPTO',
    'sports': 'SPORTS',
    'football': 'SPORTS',
    'basketball': 'SPORTS',
    'politics': 'POLITICS',
    'election': 'POLITICS',
    'business': 'ECONOMY',
    'economics': 'ECONOMY',
    'technology': 'TECHNOLOGY',
    'tech': 'TECHNOLOGY',
    'ai': 'TECHNOLOGY',
    'culture': 'CULTURE',
    'entertainment': 'CULTURE',
    'science': 'TECHNOLOGY',
    'finance': 'FINANCE'
  };

  const normalized = polyCategory.toLowerCase();
  return categoryMap[normalized] || 'ECONOMY';
}
