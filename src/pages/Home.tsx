import React from "react";
import {useSearchParams} from "react-router-dom";
import MarketGrid from "../components/MarketGrid";
import PullToRefresh from "../components/PullToRefresh";
import {fetchMarkets} from "../lib/apiClient";
import {Button} from "../components/ui/button";
import {RefreshCw} from "lucide-react";
import {toast} from "sonner";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [syncing, setSyncing] = React.useState(false);
  const [searchParams] = useSearchParams();
  const filter = searchParams.get("filter") || "All";
  
  const loadMarkets = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMarkets({ status: 'open' });
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const syncPolymarket = async () => {
    setSyncing(true);
    try {
      const response = await fetch(
        'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/polymarket-sync',
        { method: 'POST' }
      );
      const result = await response.json();
      
      if (result.success) {
        toast.success(`Synced! Imported ${result.imported} new markets`);
        await loadMarkets();
      } else {
        toast.error('Sync failed: ' + result.error);
      }
    } catch (error) {
      toast.error('Failed to sync with Polymarket');
      console.error(error);
    } finally {
      setSyncing(false);
    }
  };

  React.useEffect(() => { 
    loadMarkets();
  }, [loadMarkets]);
  
  const filtered = filter === "All" 
    ? items 
    : items.filter(m => m.category === filter);
  
  return (
    <PullToRefresh onRefresh={loadMarkets}>
      <div className="mb-4 flex justify-end">
        <Button 
          onClick={syncPolymarket} 
          disabled={syncing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
          Sync Polymarket
        </Button>
      </div>
      <MarketGrid items={filtered} loading={loading}/>
    </PullToRefresh>
  );
}
