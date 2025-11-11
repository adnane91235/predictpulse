import React from "react";
import {useSearchParams} from "react-router-dom";
import MarketGrid from "../components/MarketGrid";
import PullToRefresh from "../components/PullToRefresh";
import {fetchMarkets} from "../lib/apiClient";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [searchParams] = useSearchParams();
  const filter = searchParams.get("filter") || "All";
  
  const loadMarkets = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMarkets({ status: 'open', limit: 2000 });
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { 
    loadMarkets();
  }, [loadMarkets]);
  
  const filtered = filter === "All" 
    ? items 
    : items.filter(m => m.category === filter);
  
  return (
    <PullToRefresh onRefresh={loadMarkets}>
      <MarketGrid items={filtered} loading={loading}/>
    </PullToRefresh>
  );
}
