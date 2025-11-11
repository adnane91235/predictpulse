import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  if (!LOVABLE_API_KEY) {
    console.error('LOVABLE_API_KEY not configured');
    return;
  }

  try {
    const prompt = createImagePrompt(title, category, marketId);
    
    console.log(`Generating thumbnail for market ${marketId}: ${title}`);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        modalities: ['image', 'text']
      })
    });

    if (!response.ok) {
      console.error('AI Gateway error:', response.status);
      return;
    }

    const data = await response.json();
    const rawUrl: string | undefined = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!rawUrl) {
      console.error('No image returned from AI');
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

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const fileExt = contentType.includes('jpeg') ? 'jpg' : contentType.includes('webp') ? 'webp' : 'png';
    const path = `markets/${marketId}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('thumbnails')
      .upload(path, bytes, { contentType, upsert: true });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
    } else {
      const { data: publicUrlData } = supabase.storage.from('thumbnails').getPublicUrl(path);
      const publicUrl = publicUrlData.publicUrl;

      const { error: updateError } = await supabase
        .from('markets')
        .update({ thumbnail_url: publicUrl })
        .eq('id', marketId);

      if (updateError) {
        console.error('Error updating market:', updateError);
      } else {
        console.log(`✓ Successfully generated thumbnail for market ${marketId}`);
      }
    }
  } catch (error) {
    console.error('Error generating thumbnail:', error);
  }
}

function createImagePrompt(title: string, category: string, marketId?: string): string {
  const baseStyle = 'Simple icon-style thumbnail, 1:1 square, clean minimal design, solid color background';
  const titleLower = title.toLowerCase();
  const uniqueContext = title.substring(0, 80);
  const uniqueSuffix = ` Unique key: ${marketId ?? ''}`;

  // Sports
  if (titleLower.includes('nba') || titleLower.includes('basketball')) return `${baseStyle}. Basketball icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('nfl') || (titleLower.includes('football') && !titleLower.includes('soccer'))) return `${baseStyle}. Football icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('nhl') || titleLower.includes('hockey')) return `${baseStyle}. Hockey icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('soccer') || titleLower.includes('world cup')) return `${baseStyle}. Soccer ball icon for: ${uniqueContext}.${uniqueSuffix}`;

  // Politics
  if (titleLower.includes('election') || titleLower.includes('vote')) return `${baseStyle}. Ballot box icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('government') || titleLower.includes('shutdown')) return `${baseStyle}. Capitol building icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('president') || titleLower.includes('trump') || titleLower.includes('biden')) return `${baseStyle}. Political portrait silhouette for: ${uniqueContext}.${uniqueSuffix}`;

  // Crypto
  if (titleLower.includes('bitcoin') || titleLower.includes('btc')) return `${baseStyle}. Bitcoin B icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('ethereum') || titleLower.includes('eth')) return `${baseStyle}. Ethereum diamond icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('crypto') || titleLower.includes('coin')) return `${baseStyle}. Crypto coin icon for: ${uniqueContext}.${uniqueSuffix}`;

  // Economy
  if (titleLower.includes('fed') || titleLower.includes('interest')) return `${baseStyle}. Dollar or Fed icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('stock') || titleLower.includes('market')) return `${baseStyle}. Upward chart icon for: ${uniqueContext}.${uniqueSuffix}`;

  // Technology
  if (titleLower.includes('ai')) return `${baseStyle}. Circuit brain icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (titleLower.includes('tech')) return `${baseStyle}. Microchip icon for: ${uniqueContext}.${uniqueSuffix}`;

  // Category defaults
  if (category === 'SPORTS') return `${baseStyle}. Sports icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (category === 'POLITICS') return `${baseStyle}. Flag/building icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (category === 'CRYPTO') return `${baseStyle}. Cryptocurrency coin icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (category === 'ECONOMY') return `${baseStyle}. Dollar or chart icon for: ${uniqueContext}.${uniqueSuffix}`;
  if (category === 'TECHNOLOGY') return `${baseStyle}. Gear or chip icon for: ${uniqueContext}.${uniqueSuffix}`;

  return `${baseStyle}. Unique abstract icon for: ${uniqueContext}.${uniqueSuffix}`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse options
    let force = false;
    let limit = 50;
    try {
      const body = await req.json();
      if (typeof body?.force === 'boolean') force = body.force;
      if (typeof body?.limit === 'number') limit = Math.max(1, Math.min(200, body.limit));
    } catch {}

    let query = supabase.from('markets').select('id, title, category');
    if (!force) {
      query = query.is('thumbnail_url', null);
    }
    const { data: markets, error } = await query.limit(limit);

    if (error) {
      throw error;
    }

    console.log(`Found ${markets?.length || 0} markets without thumbnails`);

    // Generate thumbnails sequentially with delays to avoid rate limits
    let generated = 0;
    let failed = 0;

    for (const market of markets || []) {
      try {
        await generateThumbnailInBackground(market.id, market.title, market.category);
        generated++;
        // 2 second delay between requests
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (err) {
        failed++;
        console.error(`Failed to generate thumbnail for ${market.title}:`, err);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        total: markets?.length || 0,
        generated,
        failed
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in backfill-thumbnails:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to start backfill',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
