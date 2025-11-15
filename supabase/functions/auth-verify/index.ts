import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import * as base58 from "https://esm.sh/base58@2.0.1";
import nacl from "https://esm.sh/tweetnacl@1.0.3";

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
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const jwtSecret = Deno.env.get('JWT_SECRET') || 'default_secret_change_me';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { walletChain, walletAddress, signature, message, username } = await req.json();

    if (!walletAddress || !signature || !message || walletChain !== 'solana') {
      console.error('Invalid parameters:', { walletAddress: !!walletAddress, signature: !!signature, message: !!message, walletChain });
      return new Response(
        JSON.stringify({ 
          error: 'Invalid parameters',
          errorType: 'INVALID_PARAMS',
          message: 'Missing required authentication parameters'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract nonce from message
    const nonceMatch = message.match(/Nonce: ([a-f0-9-]+)/);
    if (!nonceMatch) {
      console.error('Invalid message format - no nonce found:', message);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid message format',
          errorType: 'INVALID_MESSAGE',
          message: 'Authentication message does not contain a valid nonce'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const nonce = nonceMatch[1];

    // Verify nonce exists and not consumed
    const { data: nonceData, error: nonceError } = await supabase
      .from('nonces')
      .select('*')
      .eq('nonce', nonce)
      .eq('consumed', false)
      .single();

    if (nonceError || !nonceData) {
      console.error('Nonce verification failed:', nonceError);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid or expired nonce',
          errorType: 'NONCE_EXPIRED',
          message: 'The authentication nonce has expired or already been used. Please try connecting again.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify Solana signature
    try {
      const publicKeyBytes = base58.decode(walletAddress);
      const signatureBytes = base58.decode(signature);
      const messageBytes = new TextEncoder().encode(message);

      const verified = nacl.sign.detached.verify(
        messageBytes,
        new Uint8Array(signatureBytes),
        new Uint8Array(publicKeyBytes)
      );

      if (!verified) {
        console.error('Signature verification failed - invalid signature');
        return new Response(
          JSON.stringify({ 
            error: 'Invalid signature',
            errorType: 'INVALID_SIGNATURE',
            message: 'The wallet signature could not be verified. Please ensure you signed the correct message.'
          }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } catch (error) {
      console.error('Signature verification error:', error);
      return new Response(
        JSON.stringify({ 
          error: 'Signature verification failed',
          errorType: 'SIGNATURE_ERROR',
          message: 'An error occurred while verifying your signature. Please try again.'
        }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Mark nonce as consumed
    await supabase
      .from('nonces')
      .update({ consumed: true })
      .eq('nonce', nonce);

    // Upsert user
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('wallet_address', walletAddress)
      .maybeSingle();

    let user;
    if (existingUser) {
      // Update last login
      const { data: updatedUser } = await supabase
        .from('users')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', existingUser.id)
        .select()
        .single();
      user = updatedUser;
    } else {
      // Create new user
      const newUsername = username || `predictor_${Math.random().toString(36).substring(2, 8)}`;
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          wallet_chain: walletChain,
          wallet_address: walletAddress,
          username: newUsername,
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating user:', createError);
        return new Response(
          JSON.stringify({ 
            error: 'Failed to create user',
            errorType: 'USER_CREATE_ERROR',
            message: 'Could not create your account. Please try again.'
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      user = newUser;
    }

    // Create session
    const jwtId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    await supabase
      .from('sessions')
      .insert({
        user_id: user.id,
        jwt_id: jwtId,
        ip: req.headers.get('x-forwarded-for') || 'unknown',
        user_agent: req.headers.get('user-agent') || 'unknown',
        expires_at: expiresAt.toISOString(),
      });

    // Create JWT (simplified - in production use proper JWT library)
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: user.id,
      jti: jwtId,
      exp: Math.floor(expiresAt.getTime() / 1000),
    }));
    
    const accessToken = `${header}.${payload}.signature_placeholder`;

    return new Response(
      JSON.stringify({
        accessToken,
        user: {
          id: user.id,
          walletAddress: user.wallet_address,
          username: user.username,
          balanceUsd: user.balance_usd,
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in auth-verify:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        errorType: 'SERVER_ERROR',
        message: 'An unexpected error occurred. Please try again.'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});