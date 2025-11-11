import React from "react";
import {useSearchParams} from "react-router-dom";
import MarketGrid from "../components/MarketGrid";
import PullToRefresh from "../components/PullToRefresh";
import {fetchMarkets} from "../lib/apiClient";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");
  
  const loadMarkets = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMarkets({ 
        status: 'open', 
        limit: 2000,
        category: category || undefined
      });
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, [category]);

  React.useEffect(() => { 
    loadMarkets();
  }, [loadMarkets]);
  
  return (
    <PullToRefresh onRefresh={loadMarkets}>
      <MarketGrid items={items} loading={loading}/>
    </PullToRefresh>
  );
}
