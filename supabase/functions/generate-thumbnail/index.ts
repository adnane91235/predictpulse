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
  const baseStyle = 'Simple icon-style thumbnail, 1:1 square, clean minimal design, solid color background';
  const titleLower = title.toLowerCase();
  
  // Sports - specific teams/events
  if (titleLower.includes('nba') || titleLower.includes('basketball')) {
    return `${baseStyle}. Orange basketball icon on white background`;
  }
  if (titleLower.includes('nfl') || titleLower.includes('football') && !titleLower.includes('soccer')) {
    return `${baseStyle}. Brown football icon on green background`;
  }
  if (titleLower.includes('nhl') || titleLower.includes('hockey')) {
    return `${baseStyle}. Black hockey puck icon on ice blue background`;
  }
  if (titleLower.includes('soccer') || titleLower.includes('world cup')) {
    return `${baseStyle}. Black and white soccer ball icon`;
  }
  
  // Politics
  if (titleLower.includes('trump')) {
    return `${baseStyle}. Simple silhouette portrait icon on blue background`;
  }
  if (titleLower.includes('election') || titleLower.includes('vote')) {
    return `${baseStyle}. Ballot box icon with checkmark, red and blue colors`;
  }
  if (titleLower.includes('government') || titleLower.includes('shutdown')) {
    return `${baseStyle}. Capitol building icon silhouette on blue background`;
  }
  
  // Crypto
  if (titleLower.includes('bitcoin') || titleLower.includes('btc')) {
    return `${baseStyle}. Orange Bitcoin B symbol icon on dark background`;
  }
  if (titleLower.includes('ethereum') || titleLower.includes('eth')) {
    return `${baseStyle}. Purple Ethereum diamond logo icon`;
  }
  if (titleLower.includes('crypto') || titleLower.includes('coin')) {
    return `${baseStyle}. Golden coin icon with crypto symbol`;
  }
  
  // Economy
  if (titleLower.includes('fed') || titleLower.includes('interest rate')) {
    return `${baseStyle}. Federal Reserve building icon or dollar symbol`;
  }
  if (titleLower.includes('stock') || titleLower.includes('market')) {
    return `${baseStyle}. Simple line chart icon trending upward, green color`;
  }
  
  // Technology
  if (titleLower.includes('ai') || titleLower.includes('artificial intelligence')) {
    return `${baseStyle}. Circuit brain icon, blue and white colors`;
  }
  if (titleLower.includes('tech') || titleLower.includes('silicon valley')) {
    return `${baseStyle}. Microchip icon on blue background`;
  }
  
  // Default by category
  if (category === 'SPORTS') {
    return `${baseStyle}. Generic sports trophy or medal icon`;
  }
  if (category === 'POLITICS') {
    return `${baseStyle}. Simple government building or flag icon`;
  }
  if (category === 'CRYPTO') {
    return `${baseStyle}. Generic cryptocurrency coin icon with chain links`;
  }
  if (category === 'ECONOMY') {
    return `${baseStyle}. Dollar sign or upward trend arrow icon`;
  }
  if (category === 'TECHNOLOGY') {
    return `${baseStyle}. Computer monitor or gear icon`;
  }
  
  return `${baseStyle}. Simple abstract icon for: ${title.substring(0, 60)}`;
}
