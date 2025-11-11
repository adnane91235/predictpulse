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
    const response = await fetch('https://clob.polymarket.com/markets');
    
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

    // Get existing market slugs to avoid duplicates
    const { data: existingMarkets } = await supabase
      .from('markets')
      .select('slug, title');
    
    const existingSlugs = new Set(existingMarkets?.map(m => m.slug) || []);
    const existingTitles = new Set(existingMarkets?.map(m => m.title.toLowerCase()) || []);

    let imported = 0;
    let skipped = 0;

    for (const poly of polymarkets) {
      // Filter: only active binary markets with reasonable volume
      if (!poly.active || poly.closed) {
        skipped++;
        continue;
      }

      // Basic filters
      const volume = parseFloat(poly.volume || '0');
      if (volume < 5000) { // Minimum $5k volume
        skipped++;
        continue;
      }

      // Check for duplicate
      const title = poly.question || poly.title || 'Untitled';
      const slug = createSlug(title);
      
      if (existingSlugs.has(slug) || existingTitles.has(title.toLowerCase())) {
        skipped++;
        continue;
      }

      // Calculate end time
      const endDate = poly.end_date_iso || poly.endDate;
      if (!endDate) {
        skipped++;
        continue;
      }

      const endsAt = new Date(endDate);
      const daysUntil = (endsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      
      if (daysUntil < 0 || daysUntil > 180) { // Skip if expired or too far ahead
        skipped++;
        continue;
      }

      // Map category
      const category = mapCategory(poly.category || poly.tags?.[0] || 'Other');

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

      // Limit per run
      if (imported >= 20) break;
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
