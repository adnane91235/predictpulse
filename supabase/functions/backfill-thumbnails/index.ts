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

    // Always use WebP for better compression and smaller file sizes
    const path = `markets/${marketId}.webp`;
    const optimizedContentType = 'image/webp';

    const { error: uploadError } = await supabase.storage
      .from('thumbnails')
      .upload(path, bytes, { 
        contentType: optimizedContentType, 
        upsert: true,
        cacheControl: '31536000' // Cache for 1 year since thumbnails don't change
      });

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
  const titleLower = title.toLowerCase();
  
  // Extract key entities and concepts from the title
  const entities = extractEntities(titleLower);
  
  // Deterministic color based on market ID
  const uniqueId = marketId || title || 'default';
  let sum = 0;
  for (let i = 0; i < uniqueId.length; i++) sum = (sum + uniqueId.charCodeAt(i)) % 997;
  const colorSchemes = [
    'vibrant blue and electric cyan gradient',
    'forest green with gold accents',
    'deep purple with magenta highlights',
    'sunset orange with warm amber',
    'crimson red with pink undertones',
    'ocean teal with turquoise',
    'royal indigo with lavender',
    'hot pink with coral accents',
    'golden amber with yellow highlights',
    'bright cyan with sky blue'
  ];
  const colorScheme = colorSchemes[sum % colorSchemes.length];
  
  // Build detailed, context-aware prompt - optimized for small thumbnails
  let prompt = `Professional prediction market thumbnail icon. CRITICAL: Square format 512x512px, optimized for small display sizes. High contrast, bold simple shapes, minimal details. Clean modern design. `;
  
  // Add category-specific styling
  switch (category) {
    case 'SPORTS':
      prompt += `Sports theme with dynamic action elements. `;
      if (entities.teams.length > 0) {
        prompt += `Feature ${entities.teams.join(' versus ')} with team colors and emblems. `;
      }
      if (entities.sport) {
        prompt += `${entities.sport} specific imagery: `;
        if (entities.sport.includes('basketball')) prompt += `basketball court, hoops, ball in motion. `;
        if (entities.sport.includes('football')) prompt += `football field, goalposts, dynamic play action. `;
        if (entities.sport.includes('soccer')) prompt += `soccer field, goal nets, ball trajectory. `;
        if (entities.sport.includes('baseball')) prompt += `baseball diamond, bat, ball in flight. `;
        if (entities.sport.includes('hockey')) prompt += `ice rink, hockey sticks, puck. `;
      }
      break;
      
    case 'CRYPTO':
      prompt += `Cryptocurrency theme with digital assets. `;
      if (entities.coins.length > 0) {
        prompt += `Showcase ${entities.coins.join(' and ')} with official logos and branding. `;
      }
      prompt += `Blockchain network visualization, digital currency symbols, price chart elements, futuristic tech aesthetic. `;
      break;
      
    case 'POLITICS':
      prompt += `Political theme with authority and governance. `;
      if (entities.politicians.length > 0) {
        prompt += `Feature ${entities.politicians.join(' and ')} with recognizable imagery. `;
      }
      if (titleLower.includes('election')) prompt += `Ballot boxes, voting booths, campaign imagery. `;
      if (titleLower.includes('president')) prompt += `Presidential seal, White House, official government imagery. `;
      prompt += `American flag elements, capitol building silhouette, professional political aesthetic. `;
      break;
      
    case 'TECHNOLOGY':
      prompt += `Technology theme with innovation and futurism. `;
      if (entities.companies.length > 0) {
        prompt += `Incorporate ${entities.companies.join(' and ')} branding and products. `;
      }
      if (titleLower.includes('ai')) prompt += `AI neural networks, robot, circuit patterns, machine learning visuals. `;
      if (titleLower.includes('space') || titleLower.includes('spacex') || titleLower.includes('nasa')) {
        prompt += `Space rockets, satellites, planets, cosmic elements. `;
      }
      prompt += `Sleek tech interface, innovation symbols, futuristic design. `;
      break;
      
    default: // ECONOMY
      prompt += `Economic/financial theme with market dynamics. `;
      if (titleLower.includes('stock') || titleLower.includes('nasdaq')) prompt += `Stock market charts, trading floor, ticker symbols. `;
      if (titleLower.includes('fed') || titleLower.includes('interest rate')) prompt += `Federal Reserve building, interest rate graphs, monetary symbols. `;
      if (titleLower.includes('inflation')) prompt += `Price charts, dollar signs, economic indicators. `;
      if (titleLower.includes('gold')) prompt += `Gold bars, precious metal imagery, commodity trading. `;
      prompt += `Financial charts, economic growth indicators, market trends. `;
  }
  
  // Add specific event details
  if (entities.date) {
    prompt += `Time-sensitive event marker showing ${entities.date}. `;
  }
  
  if (entities.numbers.length > 0) {
    prompt += `Highlight key metric: ${entities.numbers[0]}. `;
  }
  
  // Add color scheme and style - optimized for web thumbnails
  prompt += `Color scheme: ${colorScheme}. `;
  prompt += `Style: BOLD icon-style design, maximum contrast, simple geometric shapes, easily recognizable at 48x48px. No fine details or text. `;
  prompt += `Subject: "${title}" - simplified symbolic representation. `;
  prompt += `Format: 512x512px square, web-optimized thumbnail.`;
  
  return prompt;
}

function extractEntities(titleLower: string): {
  teams: string[];
  sport: string;
  coins: string[];
  politicians: string[];
  companies: string[];
  date: string;
  numbers: string[];
} {
  const entities = {
    teams: [] as string[],
    sport: '',
    coins: [] as string[],
    politicians: [] as string[],
    companies: [] as string[],
    date: '',
    numbers: [] as string[]
  };
  
  // Extract sports teams (common patterns)
  const teamPatterns = [
    'lakers', 'warriors', 'celtics', 'bulls', 'heat', 'nets', 'knicks',
    'yankees', 'dodgers', 'red sox', 'cubs',
    'cowboys', 'patriots', 'chiefs', 'packers', '49ers',
    'real madrid', 'barcelona', 'manchester united', 'liverpool',
    'bears', 'eagles', 'ravens', 'steelers'
  ];
  
  for (const team of teamPatterns) {
    if (titleLower.includes(team)) {
      entities.teams.push(team);
    }
  }
  
  // Extract sport type
  if (titleLower.includes('nba') || titleLower.includes('basketball')) entities.sport = 'basketball';
  else if (titleLower.includes('nfl') || titleLower.includes('football')) entities.sport = 'football';
  else if (titleLower.includes('mlb') || titleLower.includes('baseball')) entities.sport = 'baseball';
  else if (titleLower.includes('nhl') || titleLower.includes('hockey')) entities.sport = 'hockey';
  else if (titleLower.includes('soccer') || titleLower.includes('fifa')) entities.sport = 'soccer';
  
  // Extract crypto coins
  const coinPatterns = ['bitcoin', 'btc', 'ethereum', 'eth', 'solana', 'sol', 'doge', 'xrp', 'ada', 'avax'];
  for (const coin of coinPatterns) {
    if (titleLower.includes(coin)) {
      entities.coins.push(coin.toUpperCase());
    }
  }
  
  // Extract politicians
  const politicianPatterns = ['trump', 'biden', 'harris', 'desantis', 'newsom', 'obama', 'clinton'];
  for (const pol of politicianPatterns) {
    if (titleLower.includes(pol)) {
      entities.politicians.push(pol.charAt(0).toUpperCase() + pol.slice(1));
    }
  }
  
  // Extract tech companies
  const companyPatterns = ['apple', 'google', 'microsoft', 'tesla', 'amazon', 'meta', 'spacex', 'nvidia', 'openai'];
  for (const company of companyPatterns) {
    if (titleLower.includes(company)) {
      entities.companies.push(company.charAt(0).toUpperCase() + company.slice(1));
    }
  }
  
  // Extract dates
  const dateMatch = titleLower.match(/\d{4}|january|february|march|april|may|june|july|august|september|october|november|december/);
  if (dateMatch) {
    entities.date = dateMatch[0];
  }
  
  // Extract numbers
  const numberMatches = titleLower.match(/\$?\d+(?:,\d{3})*(?:\.\d+)?[kmb]?/g);
  if (numberMatches) {
    entities.numbers = numberMatches;
  }
  
  return entities;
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
