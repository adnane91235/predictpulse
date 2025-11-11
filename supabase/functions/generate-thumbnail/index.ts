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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { marketId, title, category } = await req.json();
    
    if (!marketId || !title) {
      return new Response(
        JSON.stringify({ error: 'marketId and title are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Create a prompt based on the market title and category
    const prompt = createImagePrompt(title, category, marketId);
    
    console.log(`Generating thumbnail for market ${marketId}: ${title}`);

    // Call Lovable AI image generation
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
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Credits exhausted. Please add more credits to your workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const rawUrl: string | undefined = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!rawUrl) {
      throw new Error('No image returned from AI');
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

    // Upload to storage and store a small public URL in DB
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
      throw uploadError;
    }

    const { data: publicUrlData } = supabase.storage.from('thumbnails').getPublicUrl(path);
    const publicUrl = publicUrlData.publicUrl;

    const { error: updateError } = await supabase
      .from('markets')
      .update({ thumbnail_url: publicUrl })
      .eq('id', marketId);

    if (updateError) {
      console.error('Error updating market:', updateError);
      throw updateError;
    }

    console.log(`Successfully generated thumbnail for market ${marketId}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        marketId,
        thumbnailUrl: publicUrl 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-thumbnail:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to generate thumbnail',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function createImagePrompt(title: string, category: string, marketId?: string): string {
  const baseStyle = 'Simple icon-style thumbnail, 1:1 square, clean minimal design, solid color background. Create a UNIQUE visual representation';
  
  const fullTitle = title;
  const uniqueId = marketId || title || 'default';
  // Deterministic tiny hash for color selection
  let sum = 0;
  for (let i = 0; i < uniqueId.length; i++) sum = (sum + uniqueId.charCodeAt(i)) % 997;
  const colors = ['blue', 'green', 'purple', 'orange', 'red', 'teal', 'indigo', 'pink', 'amber', 'cyan'];
  const bgColor = colors[sum % colors.length];
  
  return `${baseStyle} with ${bgColor} tones. Icon must be UNIQUE and specific to: "${fullTitle}". ID: ${uniqueId}. Make it visually distinct from other similar topics.`;
}
