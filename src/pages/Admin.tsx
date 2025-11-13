import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function Admin() {
  const [markets, setMarkets] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [resolving, setResolving] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetchOpenMarkets();
  }, []);

  const fetchOpenMarkets = async () => {
    try {
      const { data, error } = await supabase
        .from('markets')
        .select('*')
        .eq('status', 'open')
        .order('ends_at', { ascending: true });

      if (error) throw error;
      setMarkets(data || []);
    } catch (error) {
      console.error('Error fetching markets:', error);
      toast.error('Failed to load markets');
    } finally {
      setLoading(false);
    }
  };

  const resolveMarket = async (marketId: string, resolution: 'YES' | 'NO') => {
    setResolving(marketId);
    try {
      const { data, error } = await supabase.functions.invoke('market-resolve', {
        body: { marketId, resolution }
      });

      if (error) throw error;

      toast.success(`Market resolved to ${resolution}`, {
        description: `Paid out $${data.totalPaidOut.toFixed(2)} to ${data.winnersCount} winners. Platform earned $${data.platformCommission.toFixed(2)} (18% commission).`
      });

      // Refresh markets list
      fetchOpenMarkets();
    } catch (error) {
      console.error('Error resolving market:', error);
      toast.error('Failed to resolve market');
    } finally {
      setResolving(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-muted-foreground">Loading markets...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Market Resolution</h1>
        <p className="text-muted-foreground">
          Resolve markets and distribute winnings to participants. Platform earns 18% commission on all payouts.
        </p>
      </div>

      {markets.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No open markets to resolve</p>
        </div>
      ) : (
        <div className="space-y-4">
          {markets.map((market) => {
            const hasEnded = new Date(market.ends_at) < new Date();
            
            return (
              <div
                key={market.id}
                className="border rounded-lg p-6 bg-card"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{market.category}</Badge>
                      {hasEnded && <Badge variant="destructive">Ended</Badge>}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{market.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Ends: {new Date(market.ends_at).toLocaleDateString()} at{' '}
                      {new Date(market.ends_at).toLocaleTimeString()}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => resolveMarket(market.id, 'YES')}
                      disabled={resolving === market.id}
                      variant="default"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {resolving === market.id ? 'Resolving...' : 'Resolve YES'}
                    </Button>
                    <Button
                      onClick={() => resolveMarket(market.id, 'NO')}
                      disabled={resolving === market.id}
                      variant="destructive"
                    >
                      {resolving === market.id ? 'Resolving...' : 'Resolve NO'}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}