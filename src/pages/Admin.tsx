import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Merge, RefreshCw, Loader2, AlertCircle } from "lucide-react";

export default function Admin() {
  const [markets, setMarkets] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [resolving, setResolving] = React.useState<string | null>(null);
  const [merging, setMerging] = React.useState(false);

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

  const mergeDuplicates = async () => {
    setMerging(true);
    try {
      const { data, error } = await supabase.functions.invoke('merge-duplicates');

      if (error) throw error;

      toast.success('Duplicates merged successfully', {
        description: data.message || `Merged ${data.canonicalMarketsCreated} market groups`
      });
      
      console.log('Merge results:', data);
      
      // Refresh markets list
      await fetchOpenMarkets();
    } catch (error: any) {
      console.error('Error merging duplicates:', error);
      toast.error(error.message || 'Failed to merge duplicates');
    } finally {
      setMerging(false);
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
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage markets and perform administrative tasks
        </p>
      </div>

      {/* Merge Duplicates Section */}
      <Card className="p-6 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Merge className="text-primary" size={24} />
          <h2 className="text-2xl font-bold">Merge Duplicate Markets</h2>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
          This operation will detect duplicate markets (e.g., "Bitcoin Up or Down" with different time slots) 
          and merge them into parameterized markets with multiple outcomes. All positions and trades will be 
          preserved and migrated to the new structure.
        </p>

        <div className="bg-muted/50 p-4 rounded-lg mb-4 border border-border">
          <div className="flex gap-2">
            <AlertCircle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-muted-foreground">
              <strong className="text-yellow-600">Warning:</strong> This is a one-time migration 
              operation. The process will create new parameterized markets and delete old duplicate entries.
              Make sure you understand the impact before proceeding.
            </div>
          </div>
        </div>

        <Button 
          onClick={mergeDuplicates}
          disabled={merging}
          className="flex items-center gap-2"
        >
          {merging ? (
            <>
              <Loader2 className="animate-spin" size={16} />
              Merging Markets...
            </>
          ) : (
            <>
              <Merge size={16} />
              Start Merge Process
            </>
          )}
        </Button>
      </Card>

      {/* Market Resolution Section */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-1">Market Resolution</h2>
            <p className="text-sm text-muted-foreground">
              Resolve markets and distribute winnings. Platform earns 18% commission on all payouts.
            </p>
          </div>
          <Button 
            onClick={fetchOpenMarkets} 
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <RefreshCw size={14} />
            Refresh
          </Button>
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
                      {market.dimension_key && (
                        <Badge className="bg-primary text-primary-foreground">
                          {market.dimension_key}
                        </Badge>
                      )}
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
      </Card>
    </div>
  );
}