import React from "react";
import {useSearchParams} from "react-router-dom";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/apiClient";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [searchParams] = useSearchParams();
  const filter = searchParams.get("filter") || "All";
  
  React.useEffect(()=>{ 
    setLoading(true);
    fetchMarkets({ status: 'open' })
      .then(setItems)
      .finally(() => setLoading(false));
  },[]);
  
  const filtered = filter === "All" 
    ? items 
    : items.filter(m => m.category === filter);
  
  return <MarketGrid items={filtered} loading={loading}/>;
}
