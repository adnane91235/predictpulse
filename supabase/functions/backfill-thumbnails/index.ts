import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function generateThumbnailInBackground(marketId: string, title: string, category: string) {
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  if (!LOVABLE_API_KEY) {
    console.error('LOVABLE_API_KEY not configured');
    return;
  }

  try {
    const prompt = createImagePrompt(title, category);
    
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
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!imageUrl) {
      console.error('No image returned from AI');
      return;
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: updateError } = await supabase
      .from('markets')
      .update({ thumbnail_url: imageUrl })
      .eq('id', marketId);

    if (updateError) {
      console.error('Error updating market:', updateError);
    } else {
      console.log(`✓ Successfully generated thumbnail for market ${marketId}`);
    }
  } catch (error) {
    console.error('Error generating thumbnail:', error);
  }
}

function createImagePrompt(title: string, category: string): string {
  const baseStyle = 'Modern, clean, professional illustration for a prediction market. 16:9 aspect ratio. Vibrant colors with gradient backgrounds.';
  
  const titleLower = title.toLowerCase();
  
  if (category === 'CRYPTO' || titleLower.includes('bitcoin') || titleLower.includes('btc')) {
    return `${baseStyle} Bitcoin cryptocurrency theme with golden coin, blockchain network patterns, and upward trending charts. Dark blue to purple gradient background.`;
  }
  
  if (category === 'CRYPTO' || titleLower.includes('ethereum') || titleLower.includes('eth')) {
    return `${baseStyle} Ethereum cryptocurrency theme with silver/purple ethereal diamond logo, digital networks, and market charts. Purple to blue gradient background.`;
  }
  
  if (category === 'SPORTS') {
    return `${baseStyle} Sports theme with athletic action, competition elements, and dynamic movement. Orange to red gradient background.`;
  }
  
  if (category === 'POLITICS') {
    return `${baseStyle} Political theme with capitol building silhouette, voting elements, and patriotic imagery. Red to blue gradient background.`;
  }
  
  if (category === 'TECHNOLOGY') {
    return `${baseStyle} Technology theme with circuit boards, digital networks, and futuristic elements. Cyan to blue gradient background.`;
  }
  
  return `${baseStyle} Economic market theme with rising charts, financial graphs, and global market indicators. Blue to teal gradient background.`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: markets, error } = await supabase
      .from('markets')
      .select('id, title, category')
      .is('thumbnail_url', null)
      .limit(50);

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
