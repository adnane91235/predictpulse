import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper to decode base64 to Uint8Array
function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Background thumbnail generation with storage upload
async function generateThumbnailInBackground(marketId: string, title: string, category: string) {
  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not configured, skipping thumbnail generation');
      return;
    }

    const prompt = createImagePrompt(title, category);
    
    console.log(`[Background] Generating thumbnail for: ${title.substring(0, 50)}...`);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [{ role: 'user', content: prompt }],
        modalities: ['image', 'text']
      })
    });

    if (!response.ok) {
      console.error(`[Background] Failed to generate thumbnail: ${response.status}`);
      return;
    }

    const data = await response.json();
    const rawUrl: string | undefined = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!rawUrl) {
      console.error('[Background] No image URL in response');
      return;
    }

    // Prepare bytes for storage upload
    let bytes: Uint8Array;
    let contentType = 'image/png';
    if (rawUrl.startsWith('data:')) {
      const [meta, b64] = rawUrl.split(',');
      const ct = meta?.split(';')?.[0]?.split(':')?.[1];
      if (ct) contentType = ct;
      bytes = base64ToUint8Array(b64);
    } else {
      const imgResp = await fetch(rawUrl);
      const arr = await imgResp.arrayBuffer();
      bytes = new Uint8Array(arr);
      const ct = imgResp.headers.get('content-type');
      if (ct) contentType = ct;
    }

    // Update market with thumbnail
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const fileExt = contentType.includes('jpeg') ? 'jpg' : contentType.includes('webp') ? 'webp' : 'png';
    const path = `markets/${marketId}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('thumbnails')
      .upload(path, bytes, { contentType, upsert: true });

    if (uploadError) {
      console.error('[Background] Storage upload error:', uploadError);
    } else {
      const { data: publicUrlData } = supabase.storage.from('thumbnails').getPublicUrl(path);
      const publicUrl = publicUrlData.publicUrl;

      const { error } = await supabase
        .from('markets')
        .update({ thumbnail_url: publicUrl })
        .eq('id', marketId);

      if (error) {
        console.error('[Background] Failed to update market with thumbnail:', error);
      } else {
        console.log(`[Background] ✅ Generated thumbnail for: ${title.substring(0, 50)}...`);
      }
    }
  } catch (error) {
    console.error('[Background] Error generating thumbnail:', error);
  }
}

function createImagePrompt(title: string, category: string): string {
  const baseStyle = 'Simple icon-style thumbnail, 1:1 square, clean minimal design, solid color background';
  const titleLower = title.toLowerCase();
  const uniqueContext = title.substring(0, 80);
  
  // Sports
  if (titleLower.includes('nba') || titleLower.includes('basketball')) {
    return `${baseStyle}. Basketball icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('nfl') || titleLower.includes('football') && !titleLower.includes('soccer')) {
    return `${baseStyle}. Football icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('nhl') || titleLower.includes('hockey')) {
    return `${baseStyle}. Hockey icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('soccer') || titleLower.includes('world cup')) {
    return `${baseStyle}. Soccer icon for: ${uniqueContext}`;
  }
  
  // Politics
  if (titleLower.includes('trump')) {
    return `${baseStyle}. Political icon about: ${uniqueContext}`;
  }
  if (titleLower.includes('election') || titleLower.includes('vote')) {
    return `${baseStyle}. Election icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('government') || titleLower.includes('shutdown')) {
    return `${baseStyle}. Government icon for: ${uniqueContext}`;
  }
  
  // Crypto
  if (titleLower.includes('bitcoin') || titleLower.includes('btc')) {
    return `${baseStyle}. Bitcoin icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('ethereum') || titleLower.includes('eth')) {
    return `${baseStyle}. Ethereum icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('crypto') || titleLower.includes('coin')) {
    return `${baseStyle}. Crypto icon for: ${uniqueContext}`;
  }
  
  // Economy
  if (titleLower.includes('fed') || titleLower.includes('interest')) {
    return `${baseStyle}. Fed icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('stock') || titleLower.includes('market')) {
    return `${baseStyle}. Market icon for: ${uniqueContext}`;
  }
  
  // Technology
  if (titleLower.includes('ai')) {
    return `${baseStyle}. AI icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('tech')) {
    return `${baseStyle}. Tech icon for: ${uniqueContext}`;
  }
  
  // Category defaults
  if (category === 'SPORTS') return `${baseStyle}. Sports icon for: ${uniqueContext}`;
  if (category === 'POLITICS') return `${baseStyle}. Political icon for: ${uniqueContext}`;
  if (category === 'CRYPTO') return `${baseStyle}. Crypto icon for: ${uniqueContext}`;
  if (category === 'ECONOMY') return `${baseStyle}. Economic icon for: ${uniqueContext}`;
  if (category === 'TECHNOLOGY') return `${baseStyle}. Tech icon for: ${uniqueContext}`;
  
  return `${baseStyle}. Unique icon for: ${uniqueContext}`;
}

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

    for (let i = 0; i < polymarkets.length; i++) {
      const poly = polymarkets[i];
      const title = poly.question || poly.title || '';
      if (!title || title.length < 10) {
        skipped++;
        continue;
      }
      
      const slug = poly.slug || createSlug(title);
      if (existingSlugs.has(slug)) {
        // Update order for existing markets
        await supabase
          .from('markets')
          .update({ polymarket_order: i })
          .eq('slug', slug);
        skipped++;
        continue;
      }
      
      const endDateStr = poly.endDate || poly.end_date_iso || poly.endDateIso;
      const endsAt = new Date(endDateStr);
      
      // Determine category: prefer title analysis, then tags/category
      const titleCategory = mapCategory(title);
      let metaCategory: string | undefined = undefined;
      if (poly.tags && Array.isArray(poly.tags) && poly.tags.length > 0) {
        metaCategory = mapCategory(String(poly.tags.join(' ')));
      } else if (poly.category) {
        metaCategory = mapCategory(poly.category);
      }
      const category = titleCategory !== 'ECONOMY' ? titleCategory : (metaCategory || 'ECONOMY');

      try {
        // Insert market with Polymarket order
        const { data: market, error: marketError } = await supabase
          .from('markets')
          .insert({
            slug,
            title,
            description: poly.description || `Imported from Polymarket: ${title}`,
            category,
            ends_at: endsAt.toISOString(),
            status: 'open',
            b: 500, // LMSR liquidity parameter
            polymarket_order: i // Store Polymarket's order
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

        // Trigger thumbnail generation in background (non-blocking)
        generateThumbnailInBackground(market.id, title, category).catch(err => 
          console.error('Background thumbnail generation failed:', err)
        );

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
