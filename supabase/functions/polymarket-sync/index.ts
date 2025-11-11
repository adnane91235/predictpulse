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

    console.log('Fetching active events from Polymarket Gamma API...');
    
    let allEvents: any[] = [];
    let offset = 0;
    const limit = 100;
    let hasMore = true;
    
    // Paginate through all active events - use active filter which is more reliable
    while (hasMore && offset < 5000) { // Safety limit of 50 pages
      const url = `https://gamma-api.polymarket.com/events?order=id&ascending=false&active=true&limit=${limit}&offset=${offset}`;
      console.log(`Fetching page: offset=${offset}, limit=${limit}`);
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Polymarket API error: ${response.status}`);
      }

      const events = await response.json();
      
      if (!Array.isArray(events) || events.length === 0) {
        hasMore = false;
        break;
      }
      
      allEvents = allEvents.concat(events);
      console.log(`Fetched ${events.length} events, total so far: ${allEvents.length}`);
      
      if (events.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }
    
    console.log(`Total fetched: ${allEvents.length} events from Polymarket`);
    
    // Extract markets from events
    const allMarkets: any[] = [];
    for (const event of allEvents) {
      if (event.markets && Array.isArray(event.markets)) {
        allMarkets.push(...event.markets);
      }
    }
    
    console.log(`Extracted ${allMarkets.length} markets from events`);
    
    // Log sample market structure
    if (allMarkets.length > 0) {
      console.log('Sample market structure:', JSON.stringify({
        question: allMarkets[0].question,
        groupItemTitle: allMarkets[0].groupItemTitle,
        tags: allMarkets[0].tags,
        category: allMarkets[0].category,
        closed: allMarkets[0].closed,
        active: allMarkets[0].active,
        archived: allMarkets[0].archived
      }, null, 2));
    }
    
    // Filter markets - only keep truly active ones
    const now = Date.now();
    const polymarkets = allMarkets.filter(m => {
      const title = m.question || m.groupItemTitle || m.title || '';
      if (!title || title.length < 10) return false;
      
      // Must be explicitly active and not closed
      if (m.active !== true) return false;
      if (m.closed === true) return false;
      if (m.archived === true) return false;
      
      // Check end date is in the future
      const endDate = m.endDate || m.end_date_iso || m.endDateIso;
      if (endDate) {
        const endsAt = new Date(endDate).getTime();
        if (endsAt <= now) return false;
      }
      
      return true;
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
      
      const endDateStr = poly.endDate || poly.end_date_iso || poly.endDateIso;
      const endsAt = new Date(endDateStr);
      
      // Map category from tags or category field
      let category = 'ECONOMY';
      if (poly.tags && Array.isArray(poly.tags) && poly.tags.length > 0) {
        category = mapCategory(poly.tags[0]);
      } else if (poly.category) {
        category = mapCategory(poly.category);
      }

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
