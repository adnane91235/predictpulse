import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { canonicalizeMarket } from "../_shared/canonicalize.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MarketGroup {
  canonicalTopic: string;
  canonicalParams: any;
  dimensionKey: string;
  displayTitle: string;
  markets: Array<{
    id: string;
    title: string;
    outcomeKey: string;
    outcomeLabel: string;
    category: string;
    endsAt: string;
    b: number;
  }>;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('🔍 Starting duplicate market detection and merge...');

    // Fetch all open markets
    const { data: allMarkets, error: fetchError } = await supabase
      .from('markets')
      .select('*')
      .eq('status', 'open')
      .is('canonical_topic', null); // Only non-parameterized markets

    if (fetchError) {
      throw new Error(`Failed to fetch markets: ${fetchError.message}`);
    }

    console.log(`Found ${allMarkets?.length || 0} markets to analyze`);

    // Group markets by canonical representation
    const marketGroups = new Map<string, MarketGroup>();

    for (const market of allMarkets || []) {
      const canonicalized = canonicalizeMarket(market.title, market.slug);
      
      if (!canonicalized) {
        // Market doesn't match any parameterization pattern
        continue;
      }

      const groupKey = `${canonicalized.canonicalTopic}::${JSON.stringify(canonicalized.canonicalParams)}`;
      
      if (!marketGroups.has(groupKey)) {
        marketGroups.set(groupKey, {
          canonicalTopic: canonicalized.canonicalTopic,
          canonicalParams: canonicalized.canonicalParams,
          dimensionKey: canonicalized.dimensionKey || 'dateSlot',
          displayTitle: canonicalized.displayTitle,
          markets: []
        });
      }

      marketGroups.get(groupKey)!.markets.push({
        id: market.id,
        title: market.title,
        outcomeKey: canonicalized.outcomeKey,
        outcomeLabel: canonicalized.outcomeLabel,
        category: market.category,
        endsAt: market.ends_at,
        b: parseFloat(market.b)
      });
    }

    // Filter to only groups with duplicates (2+ markets)
    const duplicateGroups = Array.from(marketGroups.values())
      .filter(group => group.markets.length >= 2);

    console.log(`Found ${duplicateGroups.length} groups with duplicates`);

    let mergedCount = 0;
    let outcomesCreated = 0;
    let positionsUpdated = 0;
    let tradesUpdated = 0;

    // Process each group
    for (const group of duplicateGroups) {
      console.log(`\n📦 Merging group: ${group.displayTitle} (${group.markets.length} markets)`);

      // Create canonical market
      const firstMarket = group.markets[0];
      const { data: canonicalMarket, error: createError } = await supabase
        .from('markets')
        .insert({
          slug: group.displayTitle.toLowerCase().replace(/[^\\w\\s-]/g, '').trim().replace(/\\s+/g, '-'),
          title: group.displayTitle,
          description: `Parameterized market: ${group.displayTitle}`,
          category: firstMarket.category,
          ends_at: firstMarket.endsAt,
          status: 'open',
          b: firstMarket.b,
          canonical_topic: group.canonicalTopic,
          canonical_params: group.canonicalParams,
          dimension_key: group.dimensionKey,
          metadata: { merged: true, originalCount: group.markets.length }
        })
        .select()
        .single();

      if (createError) {
        console.error(`Failed to create canonical market:`, createError);
        continue;
      }

      console.log(`✅ Created canonical market: ${canonicalMarket.id}`);
      mergedCount++;

      // Process each duplicate market
      for (const market of group.markets) {
        console.log(`  Processing: ${market.title}`);

        // Get the market's outcomes
        const { data: oldOutcomes } = await supabase
          .from('outcomes')
          .select('*')
          .eq('market_id', market.id);

        // For binary markets, we need to decide which outcome to keep
        // The parameterized outcome represents the entire binary market
        const yesOutcome = oldOutcomes?.find(o => o.key === 'YES');
        const noOutcome = oldOutcomes?.find(o => o.key === 'NO');

        if (!yesOutcome && !noOutcome) {
          console.warn(`  ⚠️ No outcomes found for market ${market.id}`);
          continue;
        }

        // Calculate average shares across YES/NO (or use YES if available)
        const avgShares = yesOutcome ? parseFloat(yesOutcome.shares) : 0;

        // Create new outcome in canonical market
        const { data: newOutcome, error: outcomeError } = await supabase
          .from('outcomes')
          .insert({
            market_id: canonicalMarket.id,
            key: market.outcomeKey,
            label: market.outcomeLabel,
            shares: avgShares.toString(),
            color: yesOutcome?.color
          })
          .select()
          .single();

        if (outcomeError) {
          console.error(`  ❌ Failed to create outcome:`, outcomeError);
          continue;
        }

        console.log(`  ✅ Created outcome: ${newOutcome.key}`);
        outcomesCreated++;

        // Update positions: consolidate YES positions to the new outcome
        const { data: positions } = await supabase
          .from('positions')
          .select('*')
          .eq('market_id', market.id);

        for (const position of positions || []) {
          const shares = parseFloat(position.shares);
          
          if (shares === 0) continue;

          // Check if user already has a position in the canonical market for this outcome
          const { data: existingPosition } = await supabase
            .from('positions')
            .select('*')
            .eq('user_id', position.user_id)
            .eq('market_id', canonicalMarket.id)
            .eq('outcome_key', market.outcomeKey)
            .maybeSingle();

          if (existingPosition) {
            // Merge with existing position
            const combinedShares = parseFloat(existingPosition.shares) + shares;
            await supabase
              .from('positions')
              .update({ shares: combinedShares.toString() })
              .eq('id', existingPosition.id);
          } else {
            // Create new position
            await supabase
              .from('positions')
              .insert({
                user_id: position.user_id,
                market_id: canonicalMarket.id,
                outcome_key: market.outcomeKey,
                shares: shares.toString()
              });
          }
          
          positionsUpdated++;
        }

        // Update trades to point to new market and outcome
        const { error: tradesError } = await supabase
          .from('trades')
          .update({
            market_id: canonicalMarket.id,
            outcome_key: market.outcomeKey
          })
          .eq('market_id', market.id);

        if (!tradesError) {
          const { count } = await supabase
            .from('trades')
            .select('*', { count: 'exact', head: true })
            .eq('market_id', canonicalMarket.id)
            .eq('outcome_key', market.outcomeKey);
          
          tradesUpdated += count || 0;
        }

        // Delete old positions
        await supabase
          .from('positions')
          .delete()
          .eq('market_id', market.id);

        // Delete old outcomes
        await supabase
          .from('outcomes')
          .delete()
          .eq('market_id', market.id);

        // Delete old market
        await supabase
          .from('markets')
          .delete()
          .eq('id', market.id);

        console.log(`  🗑️ Deleted old market: ${market.id}`);
      }
    }

    const summary = {
      success: true,
      groupsAnalyzed: marketGroups.size,
      duplicateGroupsFound: duplicateGroups.length,
      canonicalMarketsCreated: mergedCount,
      outcomesCreated,
      positionsUpdated,
      tradesUpdated,
      message: `Merged ${mergedCount} market groups, created ${outcomesCreated} outcomes, updated ${positionsUpdated} positions and ${tradesUpdated} trades`
    };

    console.log('\n✅ Migration complete:', summary);

    return new Response(
      JSON.stringify(summary),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in merge-duplicates:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Internal server error',
        success: false 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
