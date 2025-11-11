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

    console.log('Fetching markets from Polymarket...');
    
    // Fetch active markets from Polymarket
    const response = await fetch('https://gamma-api.polymarket.com/markets');
    
    if (!response.ok) {
      throw new Error(`Polymarket API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Polymarket API response structure:', typeof data, Array.isArray(data));
    
    // Handle different response formats
    const polymarkets = Array.isArray(data) ? data : (data?.data || data?.markets || []);
    
    if (!Array.isArray(polymarkets)) {
      console.error('Unexpected API response format:', data);
      throw new Error('Polymarket API did not return an array of markets');
    }
    
    console.log(`Fetched ${polymarkets.length} markets from Polymarket`);
    
    // Log first market structure for debugging
    if (polymarkets.length > 0) {
      console.log('Sample market structure:', JSON.stringify(polymarkets[0], null, 2));
    }

    // Get existing market slugs to avoid duplicates
    const { data: existingMarkets } = await supabase
      .from('markets')
      .select('slug, title');
    
    const existingSlugs = new Set(existingMarkets?.map(m => m.slug) || []);
    const existingTitles = new Set(existingMarkets?.map(m => m.title.toLowerCase()) || []);

    let imported = 0;
    let skipped = 0;
    
    console.log(`Starting import loop for ${polymarkets.length} markets...`);
    
    // Log first market to debug structure
    if (polymarkets.length > 0) {
      const first = polymarkets[0];
      console.log('First market fields:', {
        closed: first.closed,
        acceptingOrders: first.acceptingOrders,
        volume: first.volume,
        volume24hr: first.volume24hr,
        volumeNum: first.volumeNum,
        question: first.question,
        title: first.title,
        endDateIso: first.endDateIso,
        endDate: first.endDate
      });
    }

    for (const poly of polymarkets) {
      // Skip closed or inactive markets
      if (poly.closed === true || poly.active === false) {
        skipped++;
        continue;
      }
      
      // Check end date is in future
      const endDateStr = poly.end_date_iso || poly.endDateIso || poly.endDate;
      if (!endDateStr) {
        skipped++;
        continue;
      }
      
      const endsAt = new Date(endDateStr);
      if (endsAt.getTime() < Date.now()) {
        skipped++;
        continue;
      }
      
      const title = poly.question || '';
      if (!title) {
        skipped++;
        continue;
      }
      
      const slug = poly.slug || poly.market_slug || createSlug(title);
      if (existingSlugs.has(slug)) {
        skipped++;
        continue;
      }
      
      const category = mapCategory(poly.tags?.[0] || 'ECONOMY');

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
