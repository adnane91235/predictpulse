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
    const prompt = createImagePrompt(title, category);
    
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

function createImagePrompt(title: string, category: string): string {
  const baseStyle = 'Simple icon-style thumbnail, 1:1 square, clean minimal design, solid color background';
  const titleLower = title.toLowerCase();
  
  // Extract key unique elements from title
  const uniqueContext = title.substring(0, 80);
  
  // Sports
  if (titleLower.includes('nba') || titleLower.includes('basketball')) {
    return `${baseStyle}. Basketball icon representing: ${uniqueContext}`;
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
  
  // Politics - include person/topic
  if (titleLower.includes('trump')) {
    return `${baseStyle}. Political icon specifically about: ${uniqueContext}`;
  }
  if (titleLower.includes('election') || titleLower.includes('vote')) {
    return `${baseStyle}. Election icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('government') || titleLower.includes('shutdown')) {
    return `${baseStyle}. Government icon for: ${uniqueContext}`;
  }
  
  // Crypto - include specific coin/topic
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
    return `${baseStyle}. Federal Reserve icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('stock') || titleLower.includes('market')) {
    return `${baseStyle}. Market icon for: ${uniqueContext}`;
  }
  
  // Technology
  if (titleLower.includes('ai')) {
    return `${baseStyle}. AI technology icon for: ${uniqueContext}`;
  }
  if (titleLower.includes('tech')) {
    return `${baseStyle}. Technology icon for: ${uniqueContext}`;
  }
  
  // Category defaults with unique context
  if (category === 'SPORTS') return `${baseStyle}. Sports icon for: ${uniqueContext}`;
  if (category === 'POLITICS') return `${baseStyle}. Political icon for: ${uniqueContext}`;
  if (category === 'CRYPTO') return `${baseStyle}. Crypto icon for: ${uniqueContext}`;
  if (category === 'ECONOMY') return `${baseStyle}. Economic icon for: ${uniqueContext}`;
  if (category === 'TECHNOLOGY') return `${baseStyle}. Tech icon for: ${uniqueContext}`;
  
  return `${baseStyle}. Unique icon specifically for: ${uniqueContext}`;
}
