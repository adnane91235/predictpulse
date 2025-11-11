import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!imageUrl) {
      throw new Error('No image returned from AI');
    }

    // Update the market with the generated thumbnail
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: updateError } = await supabase
      .from('markets')
      .update({ thumbnail_url: imageUrl })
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
        thumbnailUrl: imageUrl 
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
  const baseStyle = 'Modern, clean, professional illustration for a prediction market. 16:9 aspect ratio. Vibrant colors with gradient backgrounds.';
  
  // Extract key concepts from title
  const titleLower = title.toLowerCase();
  
  if (category === 'CRYPTO' || titleLower.includes('bitcoin') || titleLower.includes('btc')) {
    return `${baseStyle} Bitcoin cryptocurrency theme with golden coin, blockchain network patterns, and upward trending charts. Dark blue to purple gradient background.`;
  }
  
  if (category === 'CRYPTO' || titleLower.includes('ethereum') || titleLower.includes('eth')) {
    return `${baseStyle} Ethereum cryptocurrency theme with silver/purple ethereal diamond logo, digital networks, and market charts. Purple to blue gradient background.`;
  }
  
  if (category === 'CRYPTO' || titleLower.includes('solana') || titleLower.includes('sol')) {
    return `${baseStyle} Solana cryptocurrency theme with teal/purple gradient logo, fast blockchain visualization, and rising price indicators. Teal to purple gradient background.`;
  }
  
  if (category === 'SPORTS' || titleLower.includes('nba') || titleLower.includes('basketball')) {
    return `${baseStyle} NBA basketball theme with basketball, court elements, and action silhouettes. Orange to red gradient background.`;
  }
  
  if (category === 'SPORTS' || titleLower.includes('nfl') || titleLower.includes('football')) {
    return `${baseStyle} NFL football theme with football, field elements, and player silhouettes. Green to dark green gradient background.`;
  }
  
  if (category === 'SPORTS' || titleLower.includes('nhl') || titleLower.includes('hockey')) {
    return `${baseStyle} NHL hockey theme with hockey puck, ice rink elements, and player silhouettes. Light blue to dark blue gradient background.`;
  }
  
  if (category === 'POLITICS' || titleLower.includes('election') || titleLower.includes('president')) {
    return `${baseStyle} Political theme with capitol building silhouette, voting elements, and patriotic imagery. Red to blue gradient background.`;
  }
  
  if (category === 'TECHNOLOGY' || titleLower.includes('ai') || titleLower.includes('tech')) {
    return `${baseStyle} Technology theme with circuit boards, AI neural networks, and futuristic elements. Cyan to blue gradient background.`;
  }
  
  // Default economy/general theme
  return `${baseStyle} Economic market theme with rising charts, financial graphs, and global market indicators. Blue to teal gradient background.`;
}
