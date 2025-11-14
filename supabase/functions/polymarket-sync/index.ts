import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { canonicalizeMarket, areTitlesSimilar } from '../_shared/canonicalize.ts';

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

    // Get existing markets to check for parameterized markets
    const { data: existingMarkets } = await supabase
      .from('markets')
      .select('id, slug, title, canonical_topic, canonical_params, dimension_key');
    
    const existingSlugs = new Set(existingMarkets?.map(m => m.slug) || []);
    const existingTitles = new Set(existingMarkets?.map(m => m.title.toLowerCase()) || []);
    
    // Create a lookup for canonical markets
    const canonicalMarketsMap = new Map<string, any>();
    existingMarkets?.forEach(m => {
      if (m.canonical_topic && m.canonical_params) {
        const key = `${m.canonical_topic}::${JSON.stringify(m.canonical_params)}`;
        canonicalMarketsMap.set(key, m);
      }
    });

    let imported = 0;
    let skipped = 0;
    
    console.log(`Starting import for ${polymarkets.length} filtered markets...`);

    for (let i = 0; i < polymarkets.length; i++) {
      const poly = polymarkets[i];
      const title = poly.question || poly.title || '';
      if (!title || title.length < 10) {
        skipped++;
        continue;
      }
      
      const slug = poly.slug || createSlug(title);
      const endDateStr = poly.endDate || poly.end_date_iso || poly.endDateIso;
      const endsAt = new Date(endDateStr);
      
      // Determine category
      const titleCategory = mapCategory(title);
      let metaCategory: string | undefined = undefined;
      if (poly.tags && Array.isArray(poly.tags) && poly.tags.length > 0) {
        metaCategory = mapCategory(String(poly.tags.join(' ')));
      } else if (poly.category) {
        metaCategory = mapCategory(poly.category);
      }
      const category = titleCategory !== 'ECONOMY' ? titleCategory : (metaCategory || 'ECONOMY');
      
      // Try to canonicalize the market
      const canonicalized = canonicalizeMarket(title, slug);
      
      if (canonicalized) {
        // This market can be parameterized
        console.log(`Canonicalizing market: ${title} -> ${canonicalized.canonicalTopic}:${canonicalized.outcomeKey}`);
        
        const canonicalKey = `${canonicalized.canonicalTopic}::${JSON.stringify(canonicalized.canonicalParams)}`;
        let market = canonicalMarketsMap.get(canonicalKey);
        
        if (!market) {
          // Create new parameterized market
          const { data: newMarket, error: marketError } = await supabase
            .from('markets')
            .insert({
              slug: createSlug(canonicalized.displayTitle),
              title: canonicalized.displayTitle,
              description: `Parameterized market: ${canonicalized.displayTitle}`,
              category,
              ends_at: endsAt.toISOString(),
              status: 'open',
              b: 500,
              canonical_topic: canonicalized.canonicalTopic,
              canonical_params: canonicalized.canonicalParams,
              dimension_key: canonicalized.dimensionKey,
              metadata: { sourceTitle: title },
              polymarket_order: i
            })
            .select()
            .single();
          
          if (marketError) {
            console.error(`Failed to create canonical market:`, marketError);
            skipped++;
            continue;
          }
          
          market = newMarket;
          canonicalMarketsMap.set(canonicalKey, market);
          console.log(`✅ Created canonical market: ${market.title}`);
        }
        
        // Check if outcome already exists
        const { data: existingOutcome } = await supabase
          .from('outcomes')
          .select('id')
          .eq('market_id', market.id)
          .eq('key', canonicalized.outcomeKey)
          .single();
        
        if (!existingOutcome) {
          // Add this outcome to the market
          const { error: outcomeError } = await supabase
            .from('outcomes')
            .insert({
              market_id: market.id,
              key: canonicalized.outcomeKey,
              label: canonicalized.outcomeLabel,
              shares: 0
            });
          
          if (outcomeError) {
            console.error(`Failed to add outcome ${canonicalized.outcomeKey}:`, outcomeError);
          } else {
            console.log(`✅ Added outcome: ${canonicalized.outcomeLabel} to ${market.title}`);
            imported++;
          }
        } else {
          skipped++;
        }
        
      } else {
        // Traditional binary market (no parameterization detected)
        if (existingSlugs.has(slug)) {
          // Update order for existing markets
          await supabase
            .from('markets')
            .update({ polymarket_order: i })
            .eq('slug', slug);
          skipped++;
          continue;
        }

        try {
          // Insert traditional binary market
          const { data: market, error: marketError } = await supabase
            .from('markets')
            .insert({
              slug,
              title,
              description: poly.description || `Imported from Polymarket: ${title}`,
              category,
              ends_at: endsAt.toISOString(),
              status: 'open',
              b: 500,
              polymarket_order: i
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
              { market_id: market.id, key: 'YES', label: 'Yes', shares: 0 },
              { market_id: market.id, key: 'NO', label: 'No', shares: 0 }
            ]);

          if (outcomesError) {
            console.error(`Failed to insert outcomes for ${slug}:`, outcomesError);
          }

          // Auto-generate thumbnail using AI
          try {
            console.log(`Generating AI thumbnail for: ${title}`);
            const thumbResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/generate-thumbnail`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`
              },
              body: JSON.stringify({
                marketId: market.id,
                title: title,
                category: category
              })
            });
            
            if (thumbResponse.ok) {
              console.log(`✅ Generated thumbnail for: ${title}`);
            } else {
              const errorText = await thumbResponse.text();
              console.warn(`⚠️ Thumbnail generation skipped for ${title}: ${errorText}`);
            }
          } catch (thumbError) {
            console.warn(`⚠️ Thumbnail generation failed for ${title}:`, thumbError);
            // Don't fail the market import if thumbnail fails
          }

          imported++;
          existingSlugs.add(slug);
          existingTitles.add(title.toLowerCase());

          console.log(`✅ Imported: ${title}`);

        } catch (err) {
          console.error(`Error processing market ${title}:`, err);
          skipped++;
        }
      }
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

function mapCategory(input: string): string {
  const text = input.toLowerCase();
  
  // CRYPTO patterns
  if (text.includes('bitcoin') || text.includes('btc') || text.includes('ethereum') || text.includes('eth') ||
      text.includes('crypto') || text.includes('solana') || text.includes('sol') || text.includes('doge') ||
      text.includes('xrp') || text.includes('bnb') || text.includes('ada') || text.includes('avax') ||
      text.includes('polygon') || text.includes('matic') || text.includes('chainlink') || text.includes('link') ||
      text.includes('uniswap') || text.includes('defi') || text.includes('nft') || text.includes('web3') ||
      text.includes('blockchain') || text.includes('coin') || text.includes('token')) {
    return 'CRYPTO';
  }
  
  // SPORTS patterns  
  if (text.includes('nba') || text.includes('nfl') || text.includes('nhl') || text.includes('mlb') ||
      text.includes('football') || text.includes('basketball') || text.includes('soccer') || text.includes('tennis') ||
      text.includes('baseball') || text.includes('hockey') || text.includes('olympics') || text.includes('fifa') ||
      text.includes('championship') || text.includes('playoffs') || text.includes('world cup') ||
      text.includes('super bowl') || text.includes('champions league') || text.includes('premier league') ||
      text.includes('lakers') || text.includes('warriors') || text.includes('celtics') || text.includes('bulls') ||
      text.includes('yankees') || text.includes('cowboys') || text.includes('patriots') || text.includes('game ') ||
      text.includes('match') || text.includes('vs ') || text.includes('vs.') || text.includes('beat ') ||
      text.includes('win ') || text.includes('defeat') || text.includes('score') || text.includes('goal') ||
      text.includes('sport') || text.includes('esport') || text.includes('counter-strike') || text.includes('elo') ||
      text.includes('grammy') || text.includes('award') || text.includes('tournament')) {
    return 'SPORTS';
  }
  
  // POLITICS patterns
  if (text.includes('trump') || text.includes('biden') || text.includes('election') || text.includes('president') ||
      text.includes('congress') || text.includes('senate') || text.includes('republican') || text.includes('democrat') ||
      text.includes('vote') || text.includes('poll') || text.includes('campaign') || text.includes('political') ||
      text.includes('government') || text.includes('law') || text.includes('bill') || text.includes('policy') ||
      text.includes('court') || text.includes('supreme') || text.includes('justice') || text.includes('impeach')) {
    return 'POLITICS';
  }
  
  // TECHNOLOGY patterns
  if (text.includes('ai ') || text.includes('artificial intelligence') || text.includes('openai') || text.includes('chatgpt') ||
      text.includes('tesla') || text.includes('spacex') || text.includes('apple') || text.includes('google') ||
      text.includes('microsoft') || text.includes('amazon') || text.includes('meta') || text.includes('facebook') ||
      text.includes('tech') || text.includes('software') || text.includes('app') || text.includes('ipo') ||
      text.includes('stock') || text.includes('nasdaq') || text.includes('autonomous') || text.includes('robot') ||
      text.includes('quantum') || text.includes('nasa') || text.includes('space') || text.includes('launch')) {
    return 'TECHNOLOGY';
  }
  
  // Default to ECONOMY for financial/economic topics
  return 'ECONOMY';
}
