import React from "react";
import {useSearchParams} from "react-router-dom";
import FiltersBar from "../components/FiltersBar";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/apiClient";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [loading, setLoading] = React.useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = searchParams.get("filter") || "All";
  
  React.useEffect(()=>{ 
    setLoading(true);
    fetchMarkets({ status: 'open' })
      .then(setItems)
      .finally(() => setLoading(false));
  },[]);
  
  const handleFilterChange = (newFilter: string) => {
    if (newFilter === "All") {
      setSearchParams({});
    } else {
      setSearchParams({filter: newFilter});
    }
  };
  
  const filtered = filter === "All" 
    ? items 
    : items.filter(m => m.category === filter);
  
  if (loading) {
    return (
      <div className="container section" style={{textAlign: 'center', padding: 60}}>
        Loading markets...
      </div>
    );
  }
  
  return (
    <>
      <FiltersBar active={filter} onFilterChange={handleFilterChange}/>
      <MarketGrid items={filtered}/>
    </>
  );
}
