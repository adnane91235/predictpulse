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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get up to 10 markets without thumbnails
    const { data: markets, error: fetchError } = await supabase
      .from('markets')
      .select('id, title, category')
      .is('thumbnail_url', null)
      .limit(10);

    if (fetchError) {
      console.error('Failed to fetch markets:', fetchError);
      return new Response(JSON.stringify({ error: fetchError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!markets || markets.length === 0) {
      console.log('✅ No markets need thumbnails');
      return new Response(JSON.stringify({ message: 'All markets have thumbnails', processed: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`📸 Processing ${markets.length} markets for thumbnails...`);
    let successCount = 0;

    // Process each market
    for (const market of markets) {
      try {
        const prompt = createImagePrompt(market.title, market.category, market.id);
        console.log(`Generating thumbnail for: ${market.title.substring(0, 50)}...`);

        const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
        if (!LOVABLE_API_KEY) {
          console.error('LOVABLE_API_KEY not configured');
          continue;
        }

        // Generate image using Lovable AI
        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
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
                content: prompt,
              },
            ],
            modalities: ['image', 'text'],
          }),
        });

        if (!aiResponse.ok) {
          const errorText = await aiResponse.text();
          console.error(`AI generation failed for ${market.id}:`, aiResponse.status, errorText);
          continue;
        }

        const aiData = await aiResponse.json();
        const imageBase64 = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (!imageBase64 || !imageBase64.startsWith('data:image/')) {
          console.error(`No valid image returned for ${market.id}`);
          continue;
        }

        // Extract base64 data
        const base64Data = imageBase64.split(',')[1];
        const imageBytes = base64ToUint8Array(base64Data);

        // Upload to Supabase Storage
        const fileName = `${market.id}.png`;
        const { error: uploadError } = await supabase.storage
          .from('market-thumbnails')
          .upload(fileName, imageBytes, {
            contentType: 'image/png',
            upsert: true,
          });

        if (uploadError) {
          console.error(`Upload failed for ${market.id}:`, uploadError);
          continue;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('market-thumbnails')
          .getPublicUrl(fileName);

        // Update market record
        const { error: updateError } = await supabase
          .from('markets')
          .update({ thumbnail_url: urlData.publicUrl })
          .eq('id', market.id);

        if (updateError) {
          console.error(`Database update failed for ${market.id}:`, updateError);
          continue;
        }

        console.log(`✅ Thumbnail created for: ${market.title.substring(0, 50)}...`);
        successCount++;

      } catch (error) {
        console.error(`Failed to process ${market.id}:`, error);
      }
    }

    return new Response(
      JSON.stringify({ 
        message: `Processed ${successCount}/${markets.length} thumbnails`,
        processed: successCount,
        total: markets.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Thumbnail worker error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function createImagePrompt(title: string, category: string, marketId?: string): string {
  const baseStyle = 'Simple icon-style thumbnail, 1:1 square, clean minimal design, solid color background. Create a UNIQUE visual representation';
  
  const fullTitle = title;
  const uniqueId = marketId || title || 'default';
  // Deterministic color hash
  let sum = 0;
  for (let i = 0; i < uniqueId.length; i++) sum = (sum + uniqueId.charCodeAt(i)) % 997;
  const colors = ['blue', 'green', 'purple', 'orange', 'red', 'teal', 'indigo', 'pink', 'amber', 'cyan'];
  const bgColor = colors[sum % colors.length];
  
  return `${baseStyle} with ${bgColor} tones. Icon must be UNIQUE and specific to: "${fullTitle}". ID: ${uniqueId}. Make it visually distinct from other similar topics.`;
}
