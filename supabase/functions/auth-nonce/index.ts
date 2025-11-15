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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!; // Use service role to bypass RLS for inserts
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { walletChain, walletAddress } = await req.json();

    if (!walletAddress || walletChain !== 'solana') {
      console.error('Invalid wallet parameters:', { walletAddress: !!walletAddress, walletChain });
      return new Response(
        JSON.stringify({ 
          error: 'Invalid wallet parameters',
          errorType: 'INVALID_PARAMS',
          message: 'Missing or invalid wallet address. Please try reconnecting your wallet.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate random nonce
    const nonce = crypto.randomUUID();
    
    // Create nonce in database
    const { error: insertError } = await supabase
      .from('nonces')
      .insert({
        wallet_chain: walletChain,
        wallet_address: walletAddress,
        nonce: nonce,
      });

    if (insertError) {
      console.error('Error creating nonce:', insertError);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to create nonce',
          errorType: 'NONCE_CREATE_ERROR',
          message: 'Could not generate authentication nonce. Please try again.'
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create sign-in message
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    const messageToSign = `PredictPlus.io wants you to sign in.

Wallet: ${walletAddress}
Nonce: ${nonce}
Domain: predictplus.io
Expires: ${expiresAt}`;

    return new Response(
      JSON.stringify({ nonce, messageToSign }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in auth-nonce:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        errorType: 'SERVER_ERROR',
        message: 'An unexpected error occurred while preparing authentication. Please try again.'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});