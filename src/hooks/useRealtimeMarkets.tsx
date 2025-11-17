import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface MarketStats {
  totalMarkets: number;
  openMarkets: number;
  resolvedToday: number;
}

export function useRealtimeMarkets() {
  const [stats, setStats] = useState<MarketStats>({
    totalMarkets: 0,
    openMarkets: 0,
    resolvedToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMarketStats = async () => {
      try {
        // Get total markets
        const { count: totalMarkets } = await supabase
          .from('markets')
          .select('*', { count: 'exact', head: true });

        // Get open markets
        const { count: openMarkets } = await supabase
          .from('markets')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'open');

        // Get markets resolved today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const { count: resolvedToday } = await supabase
          .from('markets')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'resolved')
          .gte('created_at', today.toISOString());

        setStats({
          totalMarkets: totalMarkets || 0,
          openMarkets: openMarkets || 0,
          resolvedToday: resolvedToday || 0,
        });
      } catch (error) {
        console.error('Error fetching market stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMarketStats();

    // Subscribe to market changes
    const channel = supabase
      .channel('markets-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'markets'
        },
        () => {
          // Refetch stats when markets change
          fetchMarketStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { stats, loading };
}
