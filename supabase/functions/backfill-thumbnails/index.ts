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
  const baseStyle = 'Simple icon-style thumbnail, 1:1 square, clean minimal design, solid color background. Create a UNIQUE visual representation';
  
  // Use full title for maximum uniqueness + random color variation
  const fullTitle = title;
  const uniqueId = marketId ?? Math.random().toString(36);
  const colorVariant = parseInt(uniqueId.slice(-2), 36) % 10;
  const colors = ['blue', 'green', 'purple', 'orange', 'red', 'teal', 'indigo', 'pink', 'amber', 'cyan'];
  const bgColor = colors[colorVariant];
  
  return `${baseStyle} with ${bgColor} tones. Icon must be UNIQUE and specific to: "${fullTitle}". ID: ${uniqueId}. Make it visually distinct from other similar topics.`;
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
let limit = 200; // higher default batch
let offset = 0;
try {
  const body = await req.json();
  if (typeof body?.force === 'boolean') force = body.force;
  if (typeof body?.limit === 'number') limit = Math.max(1, Math.min(1000, body.limit));
  if (typeof body?.offset === 'number') offset = Math.max(0, body.offset);
} catch {}

let query = supabase.from('markets').select('id, title, category');
if (!force) {
  query = query.is('thumbnail_url', null);
}
const { data: markets, error } = await query.range(offset, offset + limit - 1);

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
